import { makeExecutableSchema } from '@graphql-tools/schema';
import { loadFiles } from '@graphql-tools/load-files';
import { mergeResolvers } from '@graphql-tools/merge';
import { print } from 'graphql';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { typeDefs } from './type-defs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// import(), not loadFilesSync's require(): required resolvers get their own copy of every module they use, apart from the server's.
const resolverFiles = await loadFiles(
  path.join(__dirname, 'modules/**/resolver.{ts,js}'),
  {
    requireMethod: (file: string) => {
      return import(pathToFileURL(file).href);
    },
  }
);

// Composition reads these links; the executable schema doesn't define their directives.
const LINKS = `extend schema
  @link(url: "https://specs.apollo.dev/federation/v2.7", import: ["@composeDirective"])
  @link(url: "https://ki-cl.com/auth/v1.0", import: ["@public"])
  @composeDirective(name: "@public")`;

// Apollo Federation's subgraph field, which an api composes this service from. The SDL it answers leaves the field out.
const SERVICE = `type _Service { sdl: String }
extend type Query { _service: _Service! }`;

const sdl = `${LINKS}\n\n${print(typeDefs)}`;

export const schema = makeExecutableSchema({
  typeDefs: [typeDefs, SERVICE],
  resolvers: [
    mergeResolvers(resolverFiles),
    {
      Query: {
        _service: () => {
          return { sdl };
        },
      },
    },
  ],
});
