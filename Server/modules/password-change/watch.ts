import {
  PasswordChanges,
  type IPasswordChange,
} from '@/Server/data-sources/mongodb/password-changes/model.js';
import {
  PasswordChangeStatus,
  type PasswordChange,
} from '@/Server/types/graphql.js';
import { toResult, type PasswordChangeResult } from './status.js';

const POLL_MS = 2000;

type Watched = Pick<PasswordChange, 'id'> & Pick<IPasswordChange, 'userGUID'>;

/**
 * The request's status, read from Mongo every two seconds and passed on when
 * it changes. It ends after CONFIRMED or EXPIRED.
 *
 * Read rather than published: the link is often opened on another instance
 * than the one holding this socket, and an in-process PubSub would not reach
 * it. Reading also covers the expiry, with no timer to keep.
 */
export function watch({ id, userGUID }: Watched): AsyncIterableIterator<{
  identityPasswordChangeUpdated: PasswordChangeResult;
}> {
  let last: PasswordChangeStatus | undefined;
  let closed = false;

  const done = { value: undefined, done: true } as const;

  return {
    async next() {
      while (
        !closed &&
        last !== PasswordChangeStatus.Confirmed &&
        last !== PasswordChangeStatus.Expired
      ) {
        const result = toResult({
          id,
          doc: await PasswordChanges.findOne({
            passwordChangeGUID: id,
            userGUID,
          }),
        });

        if (result.status !== last) {
          last = result.status;
          return {
            value: { identityPasswordChangeUpdated: result },
            done: false,
          };
        }

        await new Promise((resolve) => {
          return setTimeout(resolve, POLL_MS);
        });
      }

      return done;
    },
    // The page closed or stopped listening, so the reads stop.
    async return() {
      closed = true;
      return done;
    },
    [Symbol.asyncIterator]() {
      return this;
    },
  };
}
