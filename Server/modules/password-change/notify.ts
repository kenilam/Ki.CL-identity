import * as notifications from '@/Server/data-sources/notifications/notify.js';
import {
  PasswordChanges,
  type IPasswordChange,
} from '@/Server/data-sources/mongodb/password-changes/model.js';

type Change = Pick<IPasswordChange, 'userGUID' | 'passwordChangeGUID'> & {
  context: 'done' | 'failed' | 'waiting';
};

export async function change({
  userGUID,
  passwordChangeGUID,
  context,
}: Change): Promise<void> {
  await notifications.notify({
    ownerGUID: userGUID,
    collection: PasswordChanges.collection.collectionName,
    documentId: passwordChangeGUID,
    title: { key: 'change_password', values: {} },
    message: { key: 'password_change', values: { context } },
  });
}
