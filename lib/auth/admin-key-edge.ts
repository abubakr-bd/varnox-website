/**
 * Edge-compatible token verification for Next.js Middleware.
 * Pure JavaScript, zero Node.js dependencies (no fs, no path, no process.cwd).
 */

export const DEFAULT_ADMIN_KEY = 'VERNOX-ADMIN-808328';

export function createKeySignature(key: string): string {
  let hash = 2166136261;
  const str = `${key.trim()}:vernox_secret_salt_2026`;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function decodeBase64(b64: string): string {
  try {
    if (typeof atob !== 'undefined') {
      return decodeURIComponent(escape(atob(b64)));
    }
  } catch {
    try {
      if (typeof atob !== 'undefined') {
        return atob(b64);
      }
    } catch {
      // fallback
    }
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(b64, 'base64').toString('utf-8');
  }

  return '';
}

export interface AdminSessionPayload {
  sig: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Editor';
  issuedAt: number;
}

export function verifySessionTokenWithKey(
  token?: string | null,
  activeKey?: string
): {
  valid: boolean;
  email?: string;
  role?: 'Owner' | 'Admin' | 'Editor';
  error?: string;
} {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'No session token provided. Admin is locked.' };
  }

  try {
    const decoded = decodeBase64(token);
    if (!decoded) {
      return { valid: false, error: 'Could not decode session token.' };
    }
    const payload: AdminSessionPayload = JSON.parse(decoded);

    if (!payload || !payload.sig) {
      return { valid: false, error: 'Malformed session token.' };
    }

    const key = activeKey && activeKey.trim() ? activeKey.trim() : DEFAULT_ADMIN_KEY;
    const expectedSig = createKeySignature(key);

    if (payload.sig !== expectedSig) {
      return {
        valid: false,
        error: 'Admin Secret Key has been updated or session is invalid.',
      };
    }

    return {
      valid: true,
      email: payload.email || 'owner@vernoxbd.com',
      role: payload.role || 'Owner',
    };
  } catch {
    return { valid: false, error: 'Invalid token structure.' };
  }
}
