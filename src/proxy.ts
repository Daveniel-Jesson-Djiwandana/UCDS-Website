import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createSupabaseProxyClient } from '@/lib/supabase/proxy';

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({
    request: { headers: request.headers },
  });

  const supabase = createSupabaseProxyClient(request, response);

  const { pathname } = request.nextUrl;

  // Protect /ukm/dashboard, /ukm/admin, /ukm/leader and any sub-paths
  if (
    pathname.startsWith('/ukm/dashboard') ||
    pathname.startsWith('/ukm/admin') ||
    pathname.startsWith('/ukm/leader')
  ) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        const loginUrl = new URL('/ukm/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }
    } catch {
      // On network timeout/error, redirect to login instead of hanging
      return NextResponse.redirect(new URL('/ukm/login', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
};
