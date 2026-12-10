import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getStoredAdminHash, refreshAdminHashFromUpstash, setStoredAdminHash } from './store.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32);

let claimedAdminHash: string | null = null;

function getEffectiveClaimedHash(): string | null {
  return claimedAdminHash || getStoredAdminHash();
}

function getSigningKey(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    return crypto.createHash('sha256').update(`owner-session-v1:${envPasscode}`).digest();
  }
  const upstashToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .replace(/^Bearer\s+/i, '')
    .trim();
  if (upstashToken) {
    return crypto.createHash('sha256').update(`owner-session-upstash-v1:${upstashToken}`).digest();
  }
  const claimedHash = getEffectiveClaimedHash();
  if (claimedHash) {
    return crypto.createHash('sha256').update(`owner-session-hash-v1:${claimedHash}`).digest();
  }
  return EPHEMERAL_SECRET;
}

function hashPasscode(passcode: string, saltHex?: string): string {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeAgainstHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export async function getAdminAuthStatus() {
  const hasEnv = Boolean(getEnvPasscode());
  if (!hasEnv && !getEffectiveClaimedHash()) {
    await refreshAdminHashFromUpstash();
  }
  const needsSetup = !hasEnv && !getEffectiveClaimedHash();
  return {
    needsSetup,
    configuredViaEnv: hasEnv,
  };
}

export async function bootstrapAdminPasscode(
  passcode: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (getEnvPasscode()) {
    return { ok: false, status: 403, error: 'Admin passcode is already configured via environment secret.' };
  }
  if (!getEffectiveClaimedHash()) {
    await refreshAdminHashFromUpstash();
  }
  if (getEffectiveClaimedHash()) {
    return { ok: false, status: 409, error: 'Admin passcode has already been claimed. Please sign in.' };
  }
  if (passcode.length < 8 || passcode.length > 128) {
    return { ok: false, status: 400, error: 'Passcode must be between 8 and 128 characters.' };
  }
  const hash = hashPasscode(passcode);
  claimedAdminHash = hash;
  await setStoredAdminHash(hash);
  return { ok: true };
}

export async function verifyAdminPasscode(passcode: string): Promise<boolean> {
  const envPasscode = getEnvPasscode();
  if (envPasscode) {
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!getEffectiveClaimedHash()) {
    await refreshAdminHashFromUpstash();
  }
  const hash = getEffectiveClaimedHash();
  if (!hash) return false;
  return verifyPasscodeAgainstHash(passcode, hash);
}

export function issueAdminToken(): string {
  const exp = Date.now() + 2 * 60 * 60 * 1000; // 2 hours
  const payload = Buffer.from(JSON.stringify({ role: 'owner', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningKey()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSigningKey()).update(payload).digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded?.role === 'owner' && typeof decoded?.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !verifyAdminToken(match[1])) {
    return res.status(401).json({ error: 'Admin sign-in required to view messages.' });
  }
  return next();
}
