import { createHash, randomBytes } from 'node:crypto';

/** The copy a renewal replaced still works this long, so two tabs renewing at once both keep the session. */
const LEEWAY_MS = 30_000;

export function mint(): string {
  return randomBytes(32).toString('base64url');
}

// Only the hash is stored, so a copy of the collection signs no one in.
export function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** The filter for the live session a refresh token belongs to, the copy a renewal just replaced included. */
export function live(token: string, now: Date = new Date()) {
  const hash = digest(token);

  return {
    $or: [
      { hash },
      {
        previousHash: hash,
        rotatedAt: { $gt: new Date(now.getTime() - LEEWAY_MS) },
      },
    ],
    expiresAt: { $gt: now },
  };
}
