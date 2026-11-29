import bcrypt from 'bcrypt';

import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { translate } from '@/Server/helpers/translate.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { SignInSchema } from './validation.js';

const resolvers = {
  Mutation: {
    identitySignIn: async (
      _: unknown,
      args: { signIn: unknown },
      context: Context
    ) => {
      const input = validate(SignInSchema, args.signIn);

      const user = await Users.findOne(
        { email: input.email },
        'email password userGUID active'
      );

      if (!user) {
        throw errors.BadUserInput(translate('identity', 'error_credentials'));
      }

      if (!user.active) {
        throw errors.Forbidden(translate('identity', 'error_account_inactive'));
      }

      if (!(await bcrypt.compare(input.password, user.password))) {
        throw errors.BadUserInput(translate('identity', 'error_credentials'));
      }

      context.authorization = await session.start({
        userGUID: user.userGUID,
        kind: 'user',
      });

      return true;
    },
  },
};

export { resolvers };
