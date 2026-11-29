import { randomUUID } from 'node:crypto';

import type * as v from 'valibot';

import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import { generatePassword } from '@/Server/data-sources/mongodb/utilities/generate-password.js';
import type { Context } from '@/Server/context/index.js';
import * as session from '@/Server/helpers/session.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import * as apple from './providers/apple.js';
import * as google from './providers/google.js';
import { SocialSignInSchema } from './validation.js';

type Provider = v.InferOutput<typeof SocialSignInSchema>['provider'];

const PROVIDERS: Record<Provider, typeof google.verify> = {
  apple: apple.verify,
  google: google.verify,
};

const resolvers = {
  Mutation: {
    identitySocialSignIn: async (
      _: unknown,
      args: { socialSignIn: unknown },
      context: Context
    ) => {
      const { provider, token } = validate(
        SocialSignInSchema,
        args.socialSignIn
      );
      const info = await PROVIDERS[provider](token);
      const socialProvider = { provider, providerId: info.email };

      const existing = await Users.findOne({ email: info.email });
      const linked = existing?.socialProviders?.some((entry) => {
        return entry.provider === provider;
      });

      if (existing && !linked) {
        await Users.updateOne(
          { _id: existing._id },
          { $push: { socialProviders: socialProvider }, $set: { active: true } }
        );
      }

      // A new account gets a password no one knows, so it can only be signed in to through the provider.
      const user =
        existing ??
        (await Users.create({
          ...info,
          userGUID: randomUUID(),
          password: (await generatePassword()).hash,
          active: true,
          socialProviders: [socialProvider],
        }));

      context.authorization = await session.start({
        userGUID: user.userGUID,
        kind: 'user',
      });

      return true;
    },
  },
};

export { resolvers };
