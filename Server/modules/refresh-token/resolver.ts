import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { translate } from '@/Server/helpers/translate.js';

const resolvers = {
  Mutation: {
    identityRefreshToken: async (_: unknown, __: unknown, context: Context) => {
      const token = context.cookies.refresh_token;

      if (!token) {
        throw errors.Unauthenticated(
          translate('identity', 'error_refresh_token_missing')
        );
      }

      const authorization = await session.renew(token);

      if (!authorization) {
        throw errors.Unauthenticated(
          translate('identity', 'error_refresh_token_invalid')
        );
      }

      context.authorization = authorization;

      return true;
    },
  },
};

export { resolvers };
