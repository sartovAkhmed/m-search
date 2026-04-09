import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protected routes — require authentication
const PROTECTED_PATHS = [
  '/products/manage',
  '/categories/manage',
  '/orders/history',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));

  if (isProtected) {
    // Check for token in cookies (set via document.cookie on login)
    const token = request.cookies.get('auth_token')?.value;

    if (!token) {
      // Redirect to login, preserving the original destination
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Run middleware only on app pages, skip static files
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
