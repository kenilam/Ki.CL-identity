import type { Context } from 'server/context/index.js';
import * as session from 'server/helpers/session.js';

const resolvers = {
  Mutation: {
    identitySignOut: async (_: unknown, __: unknown, context: Context) => {
      await session.end(context.cookies.refresh_token);

      context.authorization = session.revoke;

      return true;
    },
  },
};

export { resolvers };
