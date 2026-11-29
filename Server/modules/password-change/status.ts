import type { IPasswordChange } from '@/Server/data-sources/mongodb/password-changes/model.js';
import {
  PasswordChangeStatus,
  type PasswordChange,
} from '@/Server/types/graphql.js';

/** How long the emailed link works. */
export const LINK_MS = 10 * 60 * 1000;

/** How long the page has to send the new password once the link is confirmed. */
export const COMPLETE_MS = 2 * 60 * 1000;

/** A user may ask for a new link this often. */
export const COOLDOWN_MS = 60 * 1000;

/** Mongo's date, not the branded scalar. */
export type PasswordChangeResult = Omit<
  PasswordChange,
  '__typename' | 'expiresAt'
> & {
  expiresAt: Date;
};

export function toResult({
  id,
  doc,
}: Pick<PasswordChange, 'id'> & {
  doc: IPasswordChange | null;
}): PasswordChangeResult {
  if (!doc || doc.expiresAt.getTime() <= Date.now()) {
    return {
      id,
      status: PasswordChangeStatus.Expired,
      expiresAt: doc?.expiresAt ?? new Date(),
    };
  }

  return {
    id,
    status: doc.confirmed
      ? PasswordChangeStatus.Confirmed
      : PasswordChangeStatus.Pending,
    expiresAt: doc.expiresAt,
  };
}
