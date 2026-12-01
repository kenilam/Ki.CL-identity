import { makeExecutableSchema } from '@graphql-tools/schema';
import { isObjectType, print } from 'graphql';

import * as federation from './federation.js';
import * as scalars from './modules/resolver.js';
import * as activate from './modules/activate/resolver.js';
import * as deleteMe from './modules/delete-me/resolver.js';
import * as me from './modules/me/resolver.js';
import * as passwordChange from './modules/password-change/resolver.js';
import * as refreshToken from './modules/refresh-token/resolver.js';
import * as register from './modules/register/resolver.js';
import * as signIn from './modules/sign-in/resolver.js';
import * as signOut from './modules/sign-out/resolver.js';
import * as socialSignIn from './modules/social-sign-in/resolver.js';
import * as updateMe from './modules/update-me/resolver.js';
import { typeDefs } from './type-defs.js';

const ROOT_RESOLVERS = {
  Query: 'resolve',
  Mutation: 'resolve',
  Subscription: 'subscribe',
} as const;

const subgraph = federation.subgraph(print(typeDefs));

export const schema = makeExecutableSchema({
  typeDefs: [typeDefs, subgraph.typeDefs],
  resolvers: [
    scalars.resolvers,
    activate.resolvers,
    deleteMe.resolvers,
    me.resolvers,
    passwordChange.resolvers,
    refreshToken.resolvers,
    register.resolvers,
    signIn.resolvers,
    signOut.resolvers,
    socialSignIn.resolvers,
    updateMe.resolvers,
    subgraph.resolvers,
  ],
});

const unresolved = Object.entries(ROOT_RESOLVERS).flatMap(([name, key]) => {
  const type = schema.getType(name);

  if (!isObjectType(type)) {
    return [];
  }

  return Object.values(type.getFields())
    .filter((field) => {
      return !field[key];
    })
    .map((field) => {
      return `${name}.${field.name}`;
    });
});

if (unresolved.length > 0) {
  throw new Error(`No resolver for ${unresolved.join(', ')}`);
}
