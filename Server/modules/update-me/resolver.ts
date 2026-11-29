import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import { translate } from '@/Server/helpers/translate.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { UpdateMeSchema } from './validation.js';

const resolvers = {
  Mutation: {
    // The password has its own module, because a change is confirmed by email.
    identityUpdateMe: async (
      _: unknown,
      args: { updateMe: unknown },
      context: Context
    ) => {
      if (!context.user) {
        throw errors.Unauthenticated();
      }

      const input = validate(UpdateMeSchema, args.updateMe);

      const user = await Users.findOne({
        userGUID: context.user.userGUID,
        active: true,
      });

      if (!user) {
        throw errors.Unauthenticated(
          translate('identity', 'error_user_not_found')
        );
      }

      // A field left out is kept. An empty one is cleared.
      if (input.firstName !== undefined) {
        user.firstName = input.firstName || null;
      }

      if (input.lastName !== undefined) {
        user.lastName = input.lastName || null;
      }

      await user.save();

      return true;
    },
  },
};

export { resolvers };
