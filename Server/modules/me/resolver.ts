import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import { translate } from '@/Server/helpers/translate.js';

const resolvers = {
  Query: {
    identityMe: async (_: unknown, __: unknown, context: Context) => {
      if (!context.tokenPayload) {
        throw errors.Unauthenticated();
      }

      if (!context.user) {
        return {
          userGUID: context.tokenPayload.userGUID,
          email: null,
          firstName: null,
          lastName: null,
          avatar: null,
          active: false,
          aud: 'anon',
        };
      }

      const user = await Users.findOne(
        { userGUID: context.user.userGUID, active: true },
        'userGUID email firstName lastName avatar active'
      );

      if (!user) {
        throw errors.Unauthenticated(
          translate('identity', 'error_user_not_found')
        );
      }

      return {
        userGUID: user.userGUID,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        active: user.active,
        aud: 'user',
      };
    },
  },
};

export { resolvers };
