import { NextRequest, NextResponse } from 'next/server';
import {
  isKeyValid,
  generateSessionToken,
  getAdminSecretKey,
  setAdminSecretKey,
  verifySessionToken,
} from '@/lib/auth/admin-key';
import { verifyAdminRequest } from '@/lib/auth/server-auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const key = body.secretKey || body.passkey || body.key;
    const email = body.email ? body.email.trim() : 'owner@varnox-website-omega.vercel.app';

    if (!key) {
      return NextResponse.json(
        { success: false, error: 'Please enter the Admin Secret Key.' },
        { status: 400 }
      );
    }

    if (!isKeyValid(key)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Incorrect Secret Key. Access denied.',
        },
        { status: 401 }
      );
    }

    // Key is verified! Generate signed session token
    const sessionToken = generateSessionToken(email, 'Owner');

    const response = NextResponse.json({
      success: true,
      message: 'Admin panel unlocked successfully.',
      user: {
        email,
        role: 'Owner',
      },
    });

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl?.protocol === 'https:';

    response.cookies.set('varnox_admin_session', sessionToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error: any) {
    console.error('Admin Auth Unlock Error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication processing failed.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.success || !auth.session) {
    return NextResponse.json(
      { authenticated: false, error: auth.error },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user: auth.session,
    activeKey: getAdminSecretKey(),
  });
}

/**
 * PUT: Update the Admin Secret Key
 * Only accessible by authenticated Owner.
 */
export async function PUT(req: NextRequest) {
  const auth = await verifyAdminRequest(req, 'Owner');
  if (!auth.success || !auth.session) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: Cannot change key without active Owner authorization.' },
      { status: 401 }
    );
  }

  try {
    const { newSecretKey } = await req.json();
    if (!newSecretKey || typeof newSecretKey !== 'string' || newSecretKey.trim().length < 4) {
      return NextResponse.json(
        { success: false, error: 'New Secret Key must be at least 4 characters long.' },
        { status: 400 }
      );
    }

    const cleanKey = newSecretKey.trim();
    const updated = setAdminSecretKey(cleanKey);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Failed to write updated key to disk.' },
        { status: 500 }
      );
    }

    // Refresh current user's session with the new key so the current admin stays logged in
    const freshToken = generateSessionToken(auth.session.email, auth.session.role);

    const response = NextResponse.json({
      success: true,
      message: 'Admin Secret Key successfully updated.',
      activeKey: cleanKey,
    });

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' ||
      req.nextUrl?.protocol === 'https:';

    response.cookies.set('varnox_admin_session', freshToken, {
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Error updating key' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Admin panel locked / logged out' });
  response.cookies.set('varnox_admin_session', '', {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
  return response;
}
