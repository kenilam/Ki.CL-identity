import { randomUUID } from 'node:crypto';

import express from 'express';

import { Users } from '@/Server/data-sources/mongodb/users/model.js';
import * as cookies from '@/Server/helpers/cookies.js';
import * as forwarded from '@/Server/helpers/forwarded.js';
import * as session from '@/Server/helpers/session.js';

export const sessions = express.Router();

sessions.use(express.json());

/**
 * Leaves the browser holding a whole session, from the visitor the api
 * verified (`sub`, when its access token is live) and the cookies it sent.
 * When only a new session will do, it says so, and the api asks `/new` once
 * its own checks pass.
 */
sessions.post('/', async (request, response) => {
  const sub: unknown = request.body?.sub;

  if (sub !== undefined && typeof sub !== 'string') {
    response.status(400).json({ error: 'sub must be a userGUID' });
    return;
  }

  const incoming = cookies.parse(request.headers.cookie);
  const secure = forwarded.secure(request.headers.forwarded);

  if (sub) {
    const kind = (await Users.exists({ userGUID: sub, active: true }))
      ? 'user'
      : 'anon';

    response
      .append(
        'Set-Cookie',
        incoming.aud === kind
          ? []
          : [cookies.line({ name: 'aud', value: kind, secure })]
      )
      .json({ needed: false, ended: false });
    return;
  }

  const renewed = await session.renew(incoming.refresh_token);

  if (renewed) {
    response
      .append('Set-Cookie', cookies.set({ authorization: renewed, secure }))
      .json({ needed: false, ended: false });
    return;
  }

  response.json({ needed: true, ended: incoming.aud === 'user' });
});

/** A new anonymous session, in place of the one the browser's refresh token belongs to. */
sessions.post('/new', async (request, response) => {
  const incoming = cookies.parse(request.headers.cookie);

  await session.end(incoming.refresh_token);

  response
    .append(
      'Set-Cookie',
      cookies.set({
        authorization: await session.start({
          userGUID: randomUUID(),
          kind: 'anon',
        }),
        secure: forwarded.secure(request.headers.forwarded),
      })
    )
    .status(204)
    .end();
});
