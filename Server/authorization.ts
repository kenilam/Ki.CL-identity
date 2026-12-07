import type { ApolloServerPlugin } from '@apollo/server';

import type { Context } from './context/index.js';
import * as cookies from './helpers/cookies.js';

// Appended on the Express response, since Apollo's header map would join several Set-Cookie lines into one.
export const authorization: ApolloServerPlugin<Context> = {
  async requestDidStart() {
    return {
      async willSendResponse({ contextValue }) {
        if (!contextValue.authorization) {
          return;
        }

        contextValue.response?.append(
          'Set-Cookie',
          cookies.set({
            authorization: contextValue.authorization,
            secure: contextValue.secure,
          })
        );
      },
    };
  },
};
