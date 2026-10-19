import { NextRequest } from 'next/server';
import { verifySessionToken } from './admin-key';
import { AdminRole } from '../types';

export interface AuthSession {
  email: string;
  role: AdminRole;
}

export async function verifyAdminRequest(
  req: NextRequest,
  requiredRole?: AdminRole
): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
  // Check cookie or Authorization header
  const authCookie = req.cookies.get('vernox_admin_session')?.value;
  const authHeader = req.headers.get('authorization')?.replace('Bearer ', '');

  const sessionToken = authCookie || authHeader;

  // Strict check: No bypass. Without a valid session token, access is completely denied!
  if (!sessionToken) {
    return {
      success: false,
      error: 'Unauthorized: Admin Secret Key required to unlock panel.',
    };
  }

  const verified = verifySessionToken(sessionToken);

  if (!verified.valid) {
    return {
      success: false,
      error: verified.error || 'Unauthorized: Invalid or expired Admin Secret Key.',
    };
  }

  const currentRole: AdminRole = verified.role || 'Owner';

  // Role check hierarchy if requested: Owner > Admin > Editor
  if (requiredRole) {
    if (requiredRole === 'Owner' && currentRole !== 'Owner') {
      return { success: false, error: 'Forbidden: Owner role required' };
    }
    if (requiredRole === 'Admin' && currentRole === 'Editor') {
      return { success: false, error: 'Forbidden: Admin or Owner role required' };
    }
  }

  return {
    success: true,
    session: {
      email: verified.email || 'owner@vernoxbd.com',
      role: currentRole,
    },
  };
}
