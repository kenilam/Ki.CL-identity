import jwt from 'jsonwebtoken';

import { translate } from '@/Server/helpers/translate.js';
import type { SocialUserInfo } from './types.js';

interface AppleJwtPayload {
  email?: string;
  email_verified?: boolean | string;
  sub?: string;
}

export async function verify(token: string): Promise<SocialUserInfo> {
  // Decoded, not verified. Verifying would check it against Apple's JWKS at https://appleid.apple.com/auth/keys.
  const decoded = jwt.decode(token) as AppleJwtPayload | null;

  if (!decoded?.email) {
    throw new Error(translate('identity', 'error_apple_identity'));
  }

  if (decoded.email_verified !== true && decoded.email_verified !== 'true') {
    throw new Error(translate('identity', 'error_apple_email'));
  }

  return {
    email: decoded.email,
    firstName: null,
    lastName: null,
    avatar: null,
  };
}
