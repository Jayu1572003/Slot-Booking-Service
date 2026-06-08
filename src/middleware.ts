import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  const isProtectedPath =
    pathname.startsWith('/slots') ||
    pathname.startsWith('/bookings') ||
    pathname.startsWith('/provider');

  // If user is not authenticated and trying to access a protected page, redirect to /login
  if (isProtectedPath && !token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', req.url);
    return NextResponse.redirect(loginUrl);
  }

  // If user is authenticated and trying to access login/register, redirect to their home
  if (token && (pathname === '/login' || pathname === '/register' || pathname === '/')) {
    if (token.role === 'PROVIDER') {
      return NextResponse.redirect(new URL('/provider', req.url));
    }
    return NextResponse.redirect(new URL('/slots', req.url));
  }

  // Role restriction: Only PROVIDERs can access /provider
  if (pathname.startsWith('/provider') && token && token.role !== 'PROVIDER') {
    return NextResponse.redirect(new URL('/slots', req.url));
  }

  // Role restriction: Only USERs can access /slots or /bookings
  if ((pathname.startsWith('/slots') || pathname.startsWith('/bookings')) && token && token.role !== 'USER') {
    return NextResponse.redirect(new URL('/provider', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/slots', '/bookings', '/provider/:path*', '/login', '/register'],
};
