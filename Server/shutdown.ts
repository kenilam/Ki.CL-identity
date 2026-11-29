import type { Server } from 'node:http';

import type { WebSocketServer } from 'ws';

import { mongoose } from './data-sources/mongodb/index.js';

// The open sockets and the database connection would keep the process alive past a stop signal, so tsx watch had to force-kill it on every restart.
export function shutdown({
  httpServer,
  sockets,
}: {
  httpServer: Server;
  sockets: WebSocketServer;
}) {
  return (signal: NodeJS.Signals) => {
    console.log(`${signal}: shutting down`);

    sockets.clients.forEach((client) => {
      return client.terminate();
    });
    sockets.close();
    httpServer.close();
    httpServer.closeAllConnections();

    mongoose.disconnect().finally(() => {
      return process.exit(0);
    });
  };
}
