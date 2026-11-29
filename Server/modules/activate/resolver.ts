import bcrypt from 'bcrypt';

import { Registrations } from '@/Server/data-sources/mongodb/registrations/model.js';
import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { translate } from '@/Server/helpers/translate.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { ActivateSchema } from './validation.js';

const resolvers = {
  Mutation: {
    identityActivate: async (
      _: unknown,
      args: { activate: unknown },
      context: Context
    ) => {
      const input = validate(ActivateSchema, args.activate);

      const registration = await Registrations.findOne({
        registrationGUID: input.registrationGUID,
        userGUID: input.userGUID,
      });

      if (!registration) {
        throw errors.NotFound(
          translate('identity', 'error_registration_not_found')
        );
      }

      if (!(await bcrypt.compare(input.secret, registration.secret))) {
        throw errors.BadUserInput(
          translate('identity', 'error_activation_secret')
        );
      }

      const user = await Users.findOne({ userGUID: input.userGUID });

      if (!user) {
        throw errors.NotFound(translate('identity', 'error_user_not_found'));
      }

      if (user.active) {
        throw errors.BadUserInput(
          translate('identity', 'error_account_active')
        );
      }

      await Users.updateOne({ userGUID: input.userGUID }, { active: true });
      await Registrations.deleteOne({
        registrationGUID: input.registrationGUID,
      });

      context.authorization = await session.start({
        userGUID: input.userGUID,
        kind: 'user',
      });

      return true;
    },
  },
};

export { resolvers };
