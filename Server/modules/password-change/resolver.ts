import type { Context } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import * as session from '@/Server/helpers/session.js';
import { validate } from '@/Server/helpers/validation/validate.js';
import { PasswordChanges } from '@/Server/data-sources/mongodb/password-changes/model.js';
import { PasswordChangeStatus } from '@/Server/types/graphql.js';
import { complete } from './complete.js';
import * as confirmable from './confirmable.js';
import { request } from './request.js';
import { toResult } from './status.js';
import { watch } from './watch.js';
import {
  PasswordChangeCompleteSchema,
  PasswordChangeConfirmSchema,
  PasswordChangeRequestSchema,
} from './validation.js';

function requireUser(context: Pick<Context, 'user'> | undefined) {
  if (!context?.user) {
    throw errors.Unauthenticated();
  }

  return context.user;
}

const resolvers = {
  Query: {
    identityPasswordChange: async (
      _: unknown,
      __: unknown,
      context: Context
    ) => {
      const { userGUID } = requireUser(context);
      const doc = await PasswordChanges.findOne({ userGUID });
      const result = doc && toResult({ id: doc.passwordChangeGUID, doc });

      return result?.status === PasswordChangeStatus.Expired ? null : result;
    },

    // Lets the link's page say it is spent before offering to confirm it again.
    identityPasswordChangeLink: async (
      _: unknown,
      args: { passwordChangeLink: unknown }
    ) => {
      return Boolean(
        await confirmable.find(
          validate(PasswordChangeConfirmSchema, args.passwordChangeLink)
        )
      );
    },
  },

  Mutation: {
    identityPasswordChangeRequest: async (
      _: unknown,
      args: { passwordChangeRequest: unknown },
      context: Context
    ) => {
      const user = requireUser(context);
      const input = validate(
        PasswordChangeRequestSchema,
        args.passwordChangeRequest
      );

      return request({ ...user, input });
    },

    identityPasswordChangeConfirm: async (
      _: unknown,
      args: { passwordChangeConfirm: unknown }
    ) => {
      await confirmable.confirm(
        validate(PasswordChangeConfirmSchema, args.passwordChangeConfirm)
      );

      return true;
    },

    identityPasswordChangeComplete: async (
      _: unknown,
      args: { passwordChangeComplete: unknown },
      context: Context
    ) => {
      const user = requireUser(context);
      const input = validate(
        PasswordChangeCompleteSchema,
        args.passwordChangeComplete
      );

      await complete({ ...user, input });
      context.authorization = session.revoke;

      return true;
    },
  },

  Subscription: {
    identityPasswordChangeUpdated: {
      subscribe: (_: unknown, args: { id: string }, context?: Context) => {
        return watch({ id: args.id, userGUID: requireUser(context).userGUID });
      },
    },
  },
};

export { resolvers };
