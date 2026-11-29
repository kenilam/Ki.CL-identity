import type { ExpressContextFunctionArgument } from '@as-integrations/express5';
import type {
  ConnectionInitMessage,
  Context as SocketContext,
} from 'graphql-ws';
import type { Extra } from 'graphql-ws/use/ws';

import {
  Users,
  type IUser,
} from '@/Server/data-sources/mongodb/users/model.js';
import * as accessTokens from '@/Server/helpers/access-tokens.js';
import * as cookies from '@/Server/helpers/cookies.js';
import type { Authorization } from '@/Server/helpers/session.js';

export type AuthenticatedUser = Pick<IUser, 'userGUID' | 'email' | 'active'>;

export interface Context {
  cookies: ReturnType<typeof cookies.parse>;
  tokenPayload: Pick<IUser, 'userGUID'> | null;
  user: AuthenticatedUser | null;
  /** Sent to the gateway in the response's `extensions`, which sets the cookies from it. */
  authorization: Authorization | null;
}

async function resolveUser(
  tokenPayload: Context['tokenPayload']
): Promise<AuthenticatedUser | null> {
  if (!tokenPayload) {
    return null;
  }

  const user = await Users.findOne(
    { userGUID: tokenPayload.userGUID, active: true },
    'userGUID email active'
  );

  if (!user) {
    return null;
  }

  return { userGUID: user.userGUID, email: user.email, active: user.active };
}

async function create(cookieHeader: string | undefined): Promise<Context> {
  const parsed = cookies.parse(cookieHeader);
  const userGUID = accessTokens.subject(parsed.access_token);
  const tokenPayload = userGUID ? { userGUID } : null;

  return {
    cookies: parsed,
    tokenPayload,
    user: await resolveUser(tokenPayload),
    authorization: null,
  };
}

export function createContext({
  req,
}: ExpressContextFunctionArgument): Promise<Context> {
  return create(req.headers.cookie);
}

// A browser sends its cookies on the upgrade request; a client that can't sets them in connectionParams instead.
export function createWsContext({
  connectionParams,
  extra,
}: SocketContext<ConnectionInitMessage['payload'], Extra>): Promise<Context> {
  const param = connectionParams?.cookie;

  return create(
    extra.request.headers.cookie ??
      (typeof param === 'string' ? param : undefined)
  );
}
