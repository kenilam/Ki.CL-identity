import { randomBytes, randomUUID } from 'node:crypto';

import bcrypt from 'bcrypt';
import type * as v from 'valibot';

import * as gmail from '@/Server/data-sources/google/gmail/index.js';
import { PasswordChanges } from '@/Server/data-sources/mongodb/password-changes/model.js';
import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import { generatePassword } from '@/Server/data-sources/mongodb/utilities/generate-password.js';
import type { AuthenticatedUser } from '@/Server/context/index.js';
import * as errors from '@/Server/errors/index.js';
import { translate } from '@/Server/helpers/translate.js';
import * as confirmable from './confirmable.js';
import * as notify from './notify.js';
import { COOLDOWN_MS, LINK_MS, toResult } from './status.js';
import type { PasswordChangeRequestSchema } from './validation.js';

type Request = Pick<AuthenticatedUser, 'email' | 'userGUID'> & {
  input: v.InferOutput<typeof PasswordChangeRequestSchema>;
};

/** Where the emailed link points: the host's page, which only the deployment knows. */
function confirmUrl(): string {
  const url = process.env.MAILER_PASSWORD_CHANGE_URL;

  if (!url) {
    throw errors.Unavailable(translate('identity', 'error_email_unavailable'));
  }

  return url;
}

export async function request({ email, userGUID, input }: Request) {
  const url = confirmUrl();
  const user = await Users.findOne({ userGUID, active: true }, 'password');

  // Checked before anything is sent, so a wrong password costs no email.
  if (!user || !(await bcrypt.compare(input.currentPassword, user.password))) {
    throw errors.BadUserInput(
      translate('identity', 'error_password_current_incorrect')
    );
  }

  if (input.password === input.currentPassword) {
    throw errors.BadUserInput(
      translate('identity', 'error_password_unchanged')
    );
  }

  const earlier = await PasswordChanges.findOne({ userGUID });

  if (earlier && earlier.createdAt.getTime() > Date.now() - COOLDOWN_MS) {
    throw errors.TooManyRequests(
      translate('identity', 'error_password_link_cooldown')
    );
  }

  await PasswordChanges.deleteOne({ userGUID });

  const passwordChangeGUID = randomUUID();
  const secret = randomBytes(32).toString('base64url');

  /*
   * Kept hashed with the request, not in the page, which a reload would
   * lose. The link sets nothing by itself: the password is the one given
   * here, by someone who knew the current one.
   */
  const { hash } = await generatePassword({ password: input.password });

  const doc = await PasswordChanges.create({
    passwordChangeGUID,
    userGUID,
    secret: confirmable.sha256(secret).toString('hex'),
    password: hash,
    expiresAt: new Date(Date.now() + LINK_MS),
  });

  // After `#`, so the secret is never sent to a server or kept in its logs.
  await gmail.send({
    to: email,
    ...gmail.emails.passwordChangeConfirm({
      link: `${url}#${passwordChangeGUID}.${secret}`,
      minutes: LINK_MS / 60_000,
    }),
  });

  await notify.change({ userGUID, passwordChangeGUID, context: 'waiting' });

  return toResult({ id: passwordChangeGUID, doc });
}
