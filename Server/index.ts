import * as environment from '@/Server/environment.js';

import { createServer } from 'node:http';

import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { ApolloServerPluginLandingPageDisabled } from '@apollo/server/plugin/disabled';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { expressMiddleware } from '@as-integrations/express5';
import express from 'express';

import { authorization } from './authorization.js';
import { createContext, type Context } from './context/index.js';
import * as words from './data-sources/i18n/words.js';
import * as database from './data-sources/mongodb/index.js';
import * as accessTokens from './helpers/access-tokens.js';
import { sessions } from './internal/sessions.js';
import { acceptLanguage } from './middleware/accept-language.js';
import { securityHeaders } from './middleware/security-headers.js';
import { schema } from './schema.js';
import * as clientKey from './client-key.js';
import * as sockets from './sockets.js';
import { shutdown } from './shutdown.js';

const app = express();
const httpServer = createServer(app);
const socket = sockets.listen(httpServer);

const server = new ApolloServer<Context>({
  schema,
  introspection: environment.GRAPHQL_INTROSPECTION,
  includeStacktraceInErrorResponses: process.env.NODE_ENV === 'development',
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
    {
      async serverWillStart() {
        return {
          async drainServer() {
            await socket.cleanup.dispose();
          },
        };
      },
    },
    authorization,
    environment.APOLLO_PLAYGROUND
      ? ApolloServerPluginLandingPageLocalDefault({ footer: true })
      : ApolloServerPluginLandingPageDisabled(),
  ],
});

async function start() {
  await database.connect();
  // The server's own messages are read from memory, so the strings are loaded before it answers.
  await words.load();
  await server.start();

  app.get('/health', async (_request, response) => {
    const up = await database.pingPrimary();

    response.status(up ? 200 : 503).json({ status: up ? 'ok' : 'unavailable' });
  });

  app.use(clientKey.check);

  app.get('/.well-known/jwks.json', async (_request, response) => {
    response
      .set('Cache-Control', 'public, max-age=300')
      .json(await accessTokens.jwks());
  });

  app.use('/internal/sessions', sessions);

  if (!environment.APOLLO_PLAYGROUND) {
    app.get('/api', (_request, response) => {
      response.status(404).end();
    });
  }

  app.use(
    '/api',
    securityHeaders,
    express.json(),
    acceptLanguage,
    expressMiddleware(server, { context: createContext })
  );

  app.use((_request, response) => {
    response.status(404).end();
  });

  httpServer.listen(environment.PORT, () => {
    console.log(`Identity ready on port ${environment.PORT}`);
  });

  process.once('SIGINT', shutdown({ httpServer, sockets: socket.sockets }));
  process.once('SIGTERM', shutdown({ httpServer, sockets: socket.sockets }));
}

start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
