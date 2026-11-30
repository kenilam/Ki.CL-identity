import * as pubsub from '@google-cloud/pubsub';

import * as clientKey from '@/Server/client-key.js';
import * as environment from '@/Server/environment.js';

/*
 * Tells Ki.CL-notifications that work moved on, through its Pub/Sub topic.
 * Identity never reads or writes the notifications itself. A step describes
 * itself: whose it is, the record it is about, how it looks, and its words as
 * keys in the host's `common` namespace.
 */

type Level = 'neutral' | 'confirm' | 'error' | 'info' | 'warning';

interface Text {
  key: string;
  values: Record<string, unknown>;
}

interface Step {
  ownerGUID: string;
  collection: string;
  documentId: string;
  title: Text;
  message: Text;
}

/** How each message looks, by its key and context. */
const LOOKS: Record<string, { level: Level; running: boolean }> = {
  password_change_done: { level: 'confirm', running: false },
  password_change_failed: { level: 'error', running: false },
  // Not shown as running, since nothing tells it when the link expires.
  password_change_waiting: { level: 'info', running: false },
};

let topic: pubsub.Topic | undefined;

async function send(notice: Record<string, unknown>): Promise<void> {
  try {
    if (environment.NOTIFICATIONS_TOPIC) {
      topic ??= new pubsub.PubSub().topic(environment.NOTIFICATIONS_TOPIC);
      await topic.publishMessage({ json: notice });
      return;
    }

    if (!environment.NOTIFICATIONS_URL) {
      return;
    }

    // The same request Pub/Sub would push, straight to a local service.
    await fetch(`${environment.NOTIFICATIONS_URL}/internal/notices`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [clientKey.HEADER]: environment.KICL_CLIENT_KEY,
      },
      body: JSON.stringify({
        message: {
          data: Buffer.from(JSON.stringify(notice)).toString('base64'),
        },
      }),
    });
  } catch (error) {
    console.error('[Notifications] could not send a notice', error);
  }
}

/** One visitor's notification for one record. Its path is relative to the page the host shows identity's notices under. */
export async function notify({
  ownerGUID,
  collection,
  documentId,
  title,
  message,
}: Step): Promise<void> {
  await send({
    owner: ownerGUID,
    source: `${collection}/${documentId}`,
    at: new Date().toISOString(),
    path: '/',
    ...(LOOKS[`${message.key}_${String(message.values.context)}`] ?? {
      level: 'neutral',
      running: false,
    }),
    namespace: 'common',
    title,
    message,
  });
}
