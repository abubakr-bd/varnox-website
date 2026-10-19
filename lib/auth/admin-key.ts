import fs from 'fs';
import path from 'path';
import {
  DEFAULT_ADMIN_KEY,
  createKeySignature,
  verifySessionTokenWithKey,
} from './admin-key-edge';

export { DEFAULT_ADMIN_KEY, createKeySignature };

/**
 * Returns the active Admin Secret Key from process.env, data/db.json, or default.
 */
export function getAdminSecretKey(): string {
  if (process.env.ADMIN_SECRET_KEY && process.env.ADMIN_SECRET_KEY.trim()) {
    return process.env.ADMIN_SECRET_KEY.trim();
  }

  try {
    const dbPath = path.join(process.cwd(), 'data', 'db.json');
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const data = JSON.parse(raw);
      if (data?.settings?.adminSecretKey && data.settings.adminSecretKey.trim()) {
        return data.settings.adminSecretKey.trim();
      }
    }
  } catch {
    // fallback
  }

  return DEFAULT_ADMIN_KEY;
}

/**
 * Validates a key provided by the user against the active key.
 */
export function isKeyValid(inputKey?: string | null): boolean {
  if (!inputKey || typeof inputKey !== 'string') return false;
  return inputKey.trim() === getAdminSecretKey().trim();
}

/**
 * Generates a signed session token tied directly to the current Secret Key.
 */
export function generateSessionToken(
  email: string = 'owner@vernoxbd.com',
  role: 'Owner' | 'Admin' | 'Editor' = 'Owner'
): string {
  const currentKey = getAdminSecretKey();
  const payload = {
    sig: createKeySignature(currentKey),
    email,
    role,
    issuedAt: Date.now(),
  };
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

/**
 * Verifies if a session token matches the active Secret Key.
 */
export function verifySessionToken(token?: string | null) {
  const activeKey = getAdminSecretKey();
  return verifySessionTokenWithKey(token, activeKey);
}

/**
 * Persists updated Secret Key in process.env, data/db.json, and .env.local.
 */
export function setAdminSecretKey(newKey: string): boolean {
  const cleanKey = newKey.trim();
  if (!cleanKey) return false;
  process.env.ADMIN_SECRET_KEY = cleanKey;

  try {
    const dbPath = path.join(process.cwd(), 'data', 'db.json');
    if (fs.existsSync(dbPath)) {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      const data = JSON.parse(raw);
      if (!data.settings) data.settings = {};
      data.settings.adminSecretKey = cleanKey;
      fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
    }
    const envPath = path.join(process.cwd(), '.env.local');
    fs.writeFileSync(envPath, `ADMIN_SECRET_KEY=${cleanKey}\n`, 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to persist updated admin secret key:', err);
    return false;
  }
}
