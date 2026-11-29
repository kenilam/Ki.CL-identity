import type { ApolloServerPlugin } from '@apollo/server';

import type { Context } from './context/index.js';

// Identity never writes a cookie: the gateway sets them from this and removes it before the response reaches the browser.
export const authorization: ApolloServerPlugin<Context> = {
  async requestDidStart() {
    return {
      async willSendResponse({ contextValue, response }) {
        if (!contextValue.authorization || response.body.kind !== 'single') {
          return;
        }

        response.body.singleResult.extensions = {
          ...response.body.singleResult.extensions,
          authorization: contextValue.authorization,
        };
      },
    };
  },
};
