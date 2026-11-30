import * as pubsub from '@google-cloud/pubsub';

import * as clientKey from '@/Server/client-key.js';
import * as environment from '@/Server/environment.js';
import type { IUser } from '@/Server/data-sources/mongodb/users/model.js';

/*
 * Every service that keeps something for a person subscribes to this topic
 * with a push to its own POST /internal/accounts/deleted, and deletes what it
 * holds for them. Locally there is no topic, and the same body goes straight
 * to each service in ACCOUNTS_URLS.
 */

const LOCAL_URLS = (environment.ACCOUNTS_URLS ?? '')
  .split(',')
  .map((url) => {
    return url.trim();
  })
  .filter(Boolean);
const PATH = '/internal/accounts/deleted';

let topic: pubsub.Topic | undefined;

async function post(url: string, body: string): Promise<void> {
  try {
    const response = await fetch(new URL(PATH, url), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        [clientKey.HEADER]: environment.KICL_CLIENT_KEY,
      },
      body,
    });

    if (!response.ok) {
      throw new Error(`answered ${response.status}`);
    }
  } catch (error) {
    console.error(`[Accounts] ${url} was not told of a deleted account`, error);
  }
}

export async function deleted({
  userGUID,
  email,
}: Pick<IUser, 'userGUID' | 'email'>): Promise<void> {
  const event = { userGUID, email, at: new Date().toISOString() };

  if (environment.ACCOUNTS_TOPIC) {
    topic ??= new pubsub.PubSub().topic(environment.ACCOUNTS_TOPIC);
    await topic.publishMessage({
      json: event,
      attributes: { event: 'account-deleted' },
    });
    return;
  }

  await Promise.all(
    LOCAL_URLS.map((url) => {
      return post(url, JSON.stringify(event));
    })
  );
}
