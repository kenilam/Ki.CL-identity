import { randomUUID } from 'node:crypto';

import { Registrations } from '@/Server/data-sources/mongodb/registrations/model.js';
import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import { generatePassword } from '@/Server/data-sources/mongodb/utilities/generate-password.js';
import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { translate } from '@/Server/helpers/translate.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { RegisterSchema } from './validation.js';

const resolvers = {
  Mutation: {
    identityRegister: async (
      _: unknown,
      args: { register: unknown },
      context: Context
    ) => {
      const input = validate(RegisterSchema, args.register);

      if (await Users.exists({ email: input.email })) {
        throw errors.ExistingRecord(
          translate('identity', 'error_account_exists')
        );
      }

      const userGUID = randomUUID();
      const { password: secret } = await generatePassword();

      await Users.create({
        userGUID,
        email: input.email,
        password: input.password,
        firstName: input.firstName || null,
        lastName: input.lastName || null,
        active: false,
      });

      await Registrations.create({
        registrationGUID: randomUUID(),
        secret,
        userGUID,
      });

      // The account isn't active yet, but its session starts now.
      context.authorization = await session.start({ userGUID, kind: 'user' });

      return true;
    },
  },
};

export { resolvers };
