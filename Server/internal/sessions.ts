import { randomUUID } from 'node:crypto';

import express from 'express';

import * as session from '@/Server/helpers/session.js';

// Only the gateway reaches these, past Cloud Run's invoker check, and it asks for a new session only after its Turnstile check passed.
export const sessions = express.Router();

sessions.use(express.json());

sessions.post('/', async (request, response) => {
  const replace: unknown = request.body?.replace;

  if (replace !== undefined && typeof replace !== 'string') {
    response.status(400).json({ error: 'replace must be a refresh token' });
    return;
  }

  await session.end(replace);

  response.json(await session.start({ userGUID: randomUUID(), kind: 'anon' }));
});

sessions.post('/kind', async (request, response) => {
  const refreshToken: unknown = request.body?.refresh_token;

  if (typeof refreshToken !== 'string' || !refreshToken) {
    response.status(400).json({ error: 'refresh_token is required' });
    return;
  }

  response.json({ kind: await session.kind(refreshToken) });
});
