import bcrypt from 'bcrypt';

import * as accounts from '@/Server/data-sources/accounts/index.js';
import { PasswordChanges } from '@/Server/data-sources/mongodb/password-changes/model.js';
import { Registrations } from '@/Server/data-sources/mongodb/registrations/model.js';
import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { translate } from '@/Server/helpers/translate.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { DeleteMeSchema } from './validation.js';

const resolvers = {
  Mutation: {
    identityDeleteMe: async (
      _: unknown,
      args: { deleteMe: unknown },
      context: Context
    ) => {
      if (!context.user) {
        throw errors.Unauthenticated();
      }

      const input = validate(DeleteMeSchema, args.deleteMe);
      const { userGUID } = context.user;

      const user = await Users.findOne({ userGUID }, 'password');

      if (!user) {
        throw errors.Unauthenticated(
          translate('identity', 'error_user_not_found')
        );
      }

      // The session alone isn't enough to delete an account.
      if (!(await bcrypt.compare(input.currentPassword, user.password))) {
        throw errors.BadUserInput(
          translate('identity', 'error_password_incorrect')
        );
      }

      /*
       * The sessions go first: if a later step fails, the session has still
       * ended. The user goes last, after every other owner has been told, so
       * a failed step leaves an account they can sign in to and delete again.
       */
      await session.endAll(userGUID);
      await PasswordChanges.deleteMany({ userGUID });
      await Registrations.deleteMany({ userGUID });
      await accounts.deleted(context.user);
      await Users.deleteOne({ userGUID });

      context.authorization = session.revoke;

      return true;
    },
  },
};

export { resolvers };
