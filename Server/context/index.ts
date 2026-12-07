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
import * as forwarded from '@/Server/helpers/forwarded.js';
import type { Authorization } from '@/Server/helpers/session.js';

export type AuthenticatedUser = Pick<IUser, 'userGUID' | 'email' | 'active'>;

export interface Context {
  cookies: ReturnType<typeof cookies.parse>;
  tokenPayload: Pick<IUser, 'userGUID'> | null;
  user: AuthenticatedUser | null;
  /** Written as cookies on `response`, which the api passes on to the browser. */
  authorization: Authorization | null;
  /** Whether the browser reached the api over https. */
  secure: boolean;
  /** The HTTP response; an operation on a WebSocket has none, so it can't change the session. */
  response: ExpressContextFunctionArgument['res'] | null;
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

async function create({
  cookieHeader,
  forwardedHeader,
  response,
}: {
  cookieHeader: string | undefined;
  forwardedHeader: string | undefined;
  response: Context['response'];
}): Promise<Context> {
  const parsed = cookies.parse(cookieHeader);
  const userGUID = accessTokens.subject(parsed.access_token);
  const tokenPayload = userGUID ? { userGUID } : null;

  return {
    cookies: parsed,
    tokenPayload,
    user: await resolveUser(tokenPayload),
    authorization: null,
    secure: forwarded.secure(forwardedHeader),
    response,
  };
}

export function createContext({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<Context> {
  return create({
    cookieHeader: req.headers.cookie,
    forwardedHeader: req.headers.forwarded,
    response: res,
  });
}

// A browser sends its cookies on the upgrade request; a client that can't sets them in connectionParams instead.
export function createWsContext({
  connectionParams,
  extra,
}: SocketContext<ConnectionInitMessage['payload'], Extra>): Promise<Context> {
  const param = connectionParams?.cookie;

  return create({
    cookieHeader:
      extra.request.headers.cookie ??
      (typeof param === 'string' ? param : undefined),
    forwardedHeader: extra.request.headers.forwarded,
    response: null,
  });
}
