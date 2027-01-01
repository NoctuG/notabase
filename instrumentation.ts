import type { Instrumentation } from 'next';

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { getPostHogServer } = await import('lib/posthogServer');
    getPostHogServer();

    const { isAdminLoginEnabled, ensureAdminUser } =
      await import('lib/server/adminAuth');
    if (isAdminLoginEnabled()) {
      try {
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
          process.env.SUPABASE_SERVICE_KEY ?? '',
          { auth: { autoRefreshToken: false, persistSession: false } }
        );
        await ensureAdminUser(supabase);
      } catch (error) {
        // A missing database must not keep the server from starting. The
        // admin login route retries this on the first sign-in.
        console.error('Unable to prepare the admin user', error);
      }
    }
  }
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context
) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') {
    return;
  }

  const { getPostHogServer } = await import('lib/posthogServer');
  try {
    // Request headers are left out because they carry auth tokens and cookies
    await getPostHogServer()?.captureExceptionImmediate(error, {
      properties: {
        path: request.path,
        method: request.method,
        routePath: context.routePath,
        routeType: context.routeType,
        routerKind: context.routerKind,
      },
    });
  } catch {
    // Error reporting must never affect the response
  }
};
