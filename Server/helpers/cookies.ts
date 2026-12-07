import { decodeJwt } from 'jose';

import type { Authorization } from './session.js';
import * as tokenExpiry from './token-expiry.js';

type Name = 'access_token' | 'refresh_token' | 'aud';

const NAMES: Name[] = ['access_token', 'refresh_token', 'aud'];

/** Browsers cap a cookie's lifetime at 400 days. */
const AUD_MS = 400 * 24 * 60 * 60 * 1000;

export function parse(header: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};

  for (const part of header?.split(';') ?? []) {
    const eq = part.indexOf('=');
    const key = part.slice(0, eq).trim();

    if (eq === -1 || !key) {
      continue;
    }

    cookies[key] = decodeURIComponent(part.slice(eq + 1).trim());
  }

  return cookies;
}

function expiry({ name, value }: { name: Name; value: string }): Date {
  const expiries: Record<Name, () => Date> = {
    access_token: () => {
      return new Date((decodeJwt(value).exp ?? 0) * 1000);
    },
    refresh_token: () => {
      return tokenExpiry.refresh();
    },
    aud: () => {
      return new Date(Date.now() + AUD_MS);
    },
  };

  return expiries[name]();
}

/** A page served over plain http, such as a unit's page on this machine, can't keep a `Secure` cookie. */
function attributes({
  name,
  expires,
  secure,
}: {
  name: Name;
  expires: Date;
  secure: boolean;
}): string {
  return [
    'Path=/',
    `Expires=${expires.toUTCString()}`,
    name === 'aud' ? null : 'HttpOnly',
    secure ? 'Secure' : null,
    `SameSite=${secure ? 'Strict' : 'Lax'}`,
  ]
    .filter(Boolean)
    .join('; ');
}

export function line({
  name,
  value,
  secure,
}: {
  name: Name;
  value: string;
  secure: boolean;
}): string {
  return `${name}=${encodeURIComponent(value)}; ${attributes({ name, expires: expiry({ name, value }), secure })}`;
}

/** The cookies a session change leaves the browser with, or every session cookie cleared for a revoke. */
export function set({
  authorization,
  secure,
}: {
  authorization: Authorization;
  secure: boolean;
}): string[] {
  return NAMES.map((name) => {
    return 'revoke' in authorization
      ? `${name}=; ${attributes({ name, expires: new Date(0), secure })}`
      : line({ name, value: authorization[name], secure });
  });
}
