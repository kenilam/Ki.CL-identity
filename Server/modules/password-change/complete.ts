import type * as v from 'valibot';

import * as gmail from 'server/data-sources/google/gmail/index.js';
import { PasswordChanges } from 'server/data-sources/mongodb/password-changes/model.js';
import { Users } from 'server/data-sources/mongodb/users/model.js';
import type { AuthenticatedUser } from 'server/context/index.js';
import * as errors from 'server/errors/index.js';
import * as session from 'server/helpers/session.js';
import { translate } from 'server/helpers/translate.js';
import * as notify from './notify.js';
import type { PasswordChangeCompleteSchema } from './validation.js';

type Complete = Pick<AuthenticatedUser, 'email' | 'userGUID'> & {
  input: v.InferOutput<typeof PasswordChangeCompleteSchema>;
};

/** Sets the password kept with a confirmed request, and ends every session of the account. */
export async function complete({ email, userGUID, input }: Complete) {
  const passwordChangeGUID = input.id;

  // Deleted as it is read, so a confirmed request sets one password.
  const doc = await PasswordChanges.findOneAndDelete({
    passwordChangeGUID,
    userGUID,
    confirmed: true,
    expiresAt: { $gt: new Date() },
  });

  // Already hashed, so it is written past the model's hook, which would hash it again.
  const saved =
    doc &&
    (await Users.updateOne(
      { userGUID, active: true },
      { password: doc.password }
    ));

  if (!saved?.matchedCount) {
    await notify.change({ userGUID, passwordChangeGUID, context: 'failed' });
    throw errors.BadUserInput(
      translate('identity', 'error_password_change_unconfirmed')
    );
  }

  await session.endAll(userGUID);

  // The password has changed either way, so a failed notice doesn't fail the request.
  await gmail
    .send({ to: email, ...gmail.emails.passwordChanged() })
    .catch((error) => {
      return console.error('PasswordChange: notice not sent', error);
    });

  await notify.change({ userGUID, passwordChangeGUID, context: 'done' });
}
