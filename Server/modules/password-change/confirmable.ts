import { createHash, timingSafeEqual } from 'node:crypto';

import type * as v from 'valibot';

import { PasswordChanges } from '@/Server/data-sources/mongodb/password-changes/model.js';
import * as errors from '@/Server/errors/index.js';
import { translate } from '@/Server/helpers/translate.js';
import { COMPLETE_MS } from './status.js';
import type { PasswordChangeConfirmSchema } from './validation.js';

export function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

/** The request an emailed link points to, while the link can still be confirmed. */
export async function find({
  id,
  secret,
}: v.InferOutput<typeof PasswordChangeConfirmSchema>) {
  const doc = await PasswordChanges.findOne({ passwordChangeGUID: id });

  const matches =
    !!doc &&
    !doc.confirmed &&
    doc.expiresAt.getTime() > Date.now() &&
    timingSafeEqual(sha256(secret), Buffer.from(doc.secret, 'hex'));

  return matches ? doc : null;
}

/** Called from the emailed link. The page then has COMPLETE_MS to send the new password. */
export async function confirm(
  input: v.InferOutput<typeof PasswordChangeConfirmSchema>
): Promise<void> {
  const doc = await find(input);

  // One answer for every way it can fail, so it says nothing about a request.
  if (!doc) {
    throw errors.BadUserInput(
      translate('identity', 'error_password_link_expired')
    );
  }

  doc.confirmed = true;
  doc.expiresAt = new Date(Date.now() + COMPLETE_MS);
  await doc.save();
}
