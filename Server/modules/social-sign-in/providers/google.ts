import { translate } from '@/Server/helpers/translate.js';
import type { SocialUserInfo } from './types.js';

interface GoogleUserInfo {
  email?: string;
  email_verified?: boolean;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

export async function verify(token: string): Promise<SocialUserInfo> {
  const response = await fetch(
    'https://www.googleapis.com/oauth2/v3/userinfo',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    throw new Error(translate('identity', 'error_google_token'));
  }

  const data = (await response.json()) as GoogleUserInfo;

  if (!data.email || !data.email_verified) {
    throw new Error(translate('identity', 'error_google_email'));
  }

  return {
    email: data.email,
    firstName: data.given_name || null,
    lastName: data.family_name || null,
    avatar: data.picture || null,
  };
}
