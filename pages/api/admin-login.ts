import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';
import {
  adminCredentialsMatch,
  adminEmailForUsername,
  ensureAdminUser,
  getAdminCredentials,
} from 'lib/server/adminAuth';
import { Database } from 'types/supabase';

const supabaseAdmin = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_KEY ?? '',
  { auth: { autoRefreshToken: false, persistSession: false } }
);

/**
 * Signs in the env-configured admin. The password never leaves the server
 * except as a normal Supabase session for that user.
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).end('Method Not Allowed');
    return;
  }

  const credentials = getAdminCredentials();
  if (!credentials) {
    res.status(404).json({ message: 'Admin login is not configured' });
    return;
  }

  const username =
    typeof req.body?.username === 'string' ? req.body.username : '';
  const password =
    typeof req.body?.password === 'string' ? req.body.password : '';

  if (!adminCredentialsMatch(username, password)) {
    res.status(401).json({ message: 'Invalid username or password' });
    return;
  }

  try {
    await ensureAdminUser(supabaseAdmin);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to prepare admin user';
    res.status(500).json({ message });
    return;
  }

  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_KEY ?? '',
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
  const { data, error } = await supabase.auth.signInWithPassword({
    email: adminEmailForUsername(credentials.username),
    password: credentials.password,
  });
  if (error || !data.session) {
    res.status(401).json({
      message: error?.message ?? 'Unable to sign in the admin user',
    });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  });
}
