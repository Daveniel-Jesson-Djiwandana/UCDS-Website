import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * /auth/callback
 *
 * Supabase redirects here after successful OAuth (Google).
 * We exchange the `code` query param for a user session,
 * then redirect to the dashboard.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next') ?? '/ukm/dashboard';

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(next, request.url));
    }
  }

  // If something failed, send to login with an error flag
  const loginUrl = new URL('/ukm/login', request.url);
  loginUrl.searchParams.set('error', 'oauth_failed');
  return NextResponse.redirect(loginUrl);
}
