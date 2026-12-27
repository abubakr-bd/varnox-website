import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  verifySessionTokenWithKey,
  DEFAULT_ADMIN_KEY,
} from './lib/auth/admin-key-edge';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const activeKey = process.env.ADMIN_SECRET_KEY || DEFAULT_ADMIN_KEY;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-admin-pathname', pathname);

  // Allow access to login unlock page and authentication API route
  if (pathname === '/admin/login' || pathname.startsWith('/api/admin/auth')) {
    // If user is already unlocked and visits /admin/login, forward to /admin
    if (pathname === '/admin/login') {
      const sessionCookie = req.cookies.get('varnox_admin_session')?.value;
      if (
        sessionCookie &&
        verifySessionTokenWithKey(sessionCookie, activeKey).valid
      ) {
        return NextResponse.redirect(new URL('/admin', req.url));
      }
    }
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Check session cookie or Authorization header
  const sessionCookie = req.cookies.get('varnox_admin_session')?.value;
  const authHeader = req.headers.get('authorization')?.replace('Bearer ', '');
  const token = sessionCookie || authHeader;

  const verification = verifySessionTokenWithKey(token, activeKey);

  if (!verification.valid) {
    // Reject API requests with 401 JSON
    if (pathname.startsWith('/api/admin/')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unauthorized: Admin is locked. Valid Secret Key required.',
        },
        { status: 401 }
      );
    }

    // Redirect all admin pages to /admin/login
    const loginUrl = new URL('/admin/login', req.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Attach verified user and pathname headers for layouts
  requestHeaders.set('x-admin-email', verification.email || 'owner@varnox-website-omega.vercel.app');
  requestHeaders.set('x-admin-role', verification.role || 'Owner');

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
