import { NextRequest, NextResponse } from 'next/server';

const AUTH_COOKIE = 'fc_session';
const AUTH_TOKEN  = 'fc_authenticated_v1';

// Paths that do NOT require authentication
const PUBLIC_PREFIXES = ['/login', '/_next', '/api/auth', '/favicon'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths + static demo files
  if (
    PUBLIC_PREFIXES.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith('/demo_')
  ) {
    return NextResponse.next();
  }

  const session = request.cookies.get(AUTH_COOKIE)?.value;
  if (session !== AUTH_TOKEN) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
