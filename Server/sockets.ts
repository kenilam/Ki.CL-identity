import type { Server } from 'node:http';

import {
  NoSchemaIntrospectionCustomRule,
  specifiedRules,
  validate,
} from 'graphql';
import { useServer } from 'graphql-ws/use/ws';
import { WebSocketServer, type VerifyClientCallbackSync } from 'ws';

import { createWsContext } from './context/index.js';
import * as clientKey from '@/Server/client-key.js';
import * as environment from '@/Server/environment.js';
import { schema } from './schema.js';

// graphql-ws runs operations against the schema directly, so it ignores Apollo Server's introspection setting.
const RULES = environment.GRAPHQL_INTROSPECTION
  ? specifiedRules
  : [...specifiedRules, NoSchemaIntrospectionCustomRule];

export function listen(httpServer: Server) {
  const sockets = new WebSocketServer({
    server: httpServer,
    path: '/api',
    verifyClient: ({ req }: Parameters<VerifyClientCallbackSync>[0]) => {
      return clientKey.matches(req);
    },
  });
  const cleanup = useServer(
    {
      schema,
      context: createWsContext,
      validate: (socketSchema, document, rules, options) => {
        return validate(socketSchema, document, rules ?? RULES, options);
      },
    },
    sockets
  );

  return { sockets, cleanup };
}
