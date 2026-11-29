import {
  Sessions,
  type ISession,
} from '@/Server/data-sources/mongodb/sessions/model.js';
import * as accessTokens from './access-tokens.js';
import * as refreshTokens from './refresh-tokens.js';
import * as tokenExpiry from './token-expiry.js';

type Owner = Pick<ISession, 'userGUID' | 'kind'>;

export type Authorization =
  | { access_token: string; refresh_token: string; aud: ISession['kind'] }
  | { revoke: true };

export const revoke: Authorization = { revoke: true };

async function issue({
  userGUID,
  kind,
  refreshToken,
}: Owner & { refreshToken: string }): Promise<Authorization> {
  return {
    access_token: await accessTokens.sign(userGUID),
    refresh_token: refreshToken,
    aud: kind,
  };
}

export async function start({ userGUID, kind }: Owner): Promise<Authorization> {
  if (kind === 'user') {
    await Sessions.deleteMany({ userGUID });
  }

  const refreshToken = refreshTokens.mint();

  await Sessions.create({
    hash: refreshTokens.digest(refreshToken),
    userGUID,
    kind,
    expiresAt: tokenExpiry.refresh(),
  });

  return issue({ userGUID, kind, refreshToken });
}

export async function renew(
  refreshToken: string | undefined
): Promise<Authorization | null> {
  if (!refreshToken) {
    return null;
  }

  const now = new Date();
  const next = refreshTokens.mint();

  const record = await Sessions.collection.findOneAndUpdate(
    refreshTokens.live(refreshToken, now),
    [
      {
        $set: {
          previousHash: '$hash',
          hash: refreshTokens.digest(next),
          rotatedAt: now,
          expiresAt: tokenExpiry.refresh(now),
        },
      },
    ],
    { returnDocument: 'after' }
  );

  if (!record) {
    return null;
  }

  return issue({
    userGUID: record.userGUID as Owner['userGUID'],
    kind: record.kind as Owner['kind'],
    refreshToken: next,
  });
}

export async function kind(
  refreshToken: string
): Promise<Owner['kind'] | null> {
  const record = await Sessions.findOne(
    refreshTokens.live(refreshToken),
    'kind'
  ).lean();

  return record?.kind ?? null;
}

export async function end(refreshToken: string | undefined): Promise<void> {
  if (!refreshToken) {
    return;
  }

  await Sessions.deleteOne({ hash: refreshTokens.digest(refreshToken) });
}

export async function endAll(userGUID: Owner['userGUID']): Promise<void> {
  await Sessions.deleteMany({ userGUID });
}
