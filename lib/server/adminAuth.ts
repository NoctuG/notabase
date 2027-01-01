import { createHash, timingSafeEqual } from 'crypto';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { BillingFrequency, PlanId } from 'constants/pricing';
import { SubscriptionStatus, type Database } from 'types/supabase';

const ADMIN_EMAIL_DOMAIN = 'notabase.local';
const SELF_HOSTED_PERIOD_END = '2099-12-31T00:00:00.000Z';

export type AdminCredentials = {
  username: string;
  password: string;
};

/** Admin login is on only when both env vars are set. */
export function getAdminCredentials(): AdminCredentials | null {
  const username = process.env.ADMIN_USERNAME?.trim() ?? '';
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!username || !password) {
    return null;
  }
  return { username, password };
}

export function isAdminLoginEnabled() {
  return getAdminCredentials() !== null;
}

/**
 * Supabase Auth signs in with an email address. A username without "@" is
 * stored as `<username>@notabase.local`.
 */
export function adminEmailForUsername(username: string) {
  const value = username.trim();
  if (value.includes('@')) {
    return value.toLowerCase();
  }
  return `${value.toLowerCase()}@${ADMIN_EMAIL_DOMAIN}`;
}

const digest = (value: string) => createHash('sha256').update(value).digest();

const safeEqual = (left: string, right: string) =>
  timingSafeEqual(digest(left), digest(right));

export function adminCredentialsMatch(username: string, password: string) {
  const credentials = getAdminCredentials();
  if (!credentials) {
    return false;
  }

  const givenUsername = username.trim();
  const expectedUsername = credentials.username;
  const usernameMatches = expectedUsername.includes('@')
    ? safeEqual(givenUsername.toLowerCase(), expectedUsername.toLowerCase())
    : safeEqual(givenUsername, expectedUsername);

  return usernameMatches && safeEqual(password, credentials.password);
}

async function findUserByEmail(
  supabase: SupabaseClient<Database>,
  email: string
): Promise<User | null> {
  const perPage = 200;
  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error) {
      throw error;
    }
    const match = data.users.find(
      (user) => user.email?.toLowerCase() === email.toLowerCase()
    );
    if (match) {
      return match;
    }
    if (data.users.length < perPage) {
      return null;
    }
  }
  return null;
}

async function ensureProSubscription(
  supabase: SupabaseClient<Database>,
  userId: string
) {
  const { error } = await supabase.from('subscriptions').upsert(
    {
      user_id: userId,
      stripe_customer_id: `self-hosted-${userId}`,
      plan_id: PlanId.Pro,
      subscription_status: SubscriptionStatus.Active,
      current_period_end: SELF_HOSTED_PERIOD_END,
      cancel_at_period_end: false,
      frequency: BillingFrequency.Annual,
    },
    { onConflict: 'user_id' }
  );
  if (error) {
    throw error;
  }
}

/**
 * Creates the env-configured admin if needed, keeps the password in sync, and
 * gives that user the Pro plan so a self-hosted instance is not note-capped.
 */
export async function ensureAdminUser(supabase: SupabaseClient<Database>) {
  const credentials = getAdminCredentials();
  if (!credentials) {
    return null;
  }

  const email = adminEmailForUsername(credentials.username);
  const existing = await findUserByEmail(supabase, email);

  let userId = existing?.id;
  if (!existing) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password: credentials.password,
      email_confirm: true,
      user_metadata: { username: credentials.username },
    });
    if (error || !data.user) {
      throw error ?? new Error('Unable to create the admin user');
    }
    userId = data.user.id;
  } else {
    const { error } = await supabase.auth.admin.updateUserById(existing.id, {
      password: credentials.password,
      email_confirm: true,
      user_metadata: { username: credentials.username },
    });
    if (error) {
      throw error;
    }
  }

  if (!userId) {
    throw new Error('Unable to resolve the admin user');
  }

  const { data: userRow, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('id', userId)
    .maybeSingle();
  if (userError) {
    throw userError;
  }
  if (!userRow) {
    const { error: insertError } = await supabase
      .from('users')
      .insert({ id: userId });
    if (insertError) {
      throw insertError;
    }
  }

  await ensureProSubscription(supabase, userId);
  return { userId, email };
}
