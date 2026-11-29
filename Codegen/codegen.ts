import type { CodegenConfig } from '@graphql-codegen/cli';

const SCALAR_MAP_SERVER = {
  DateTime: '@/Codegen/scalars.js#DateTime',
  EmailAddress: '@/Codegen/scalars.js#EmailAddress',
  UUID: '@/Codegen/scalars.js#UUID',
};

const config: CodegenConfig = {
  schema: '../Server/modules/**/*.graphql',
  generates: {
    '../Server/types/graphql.ts': {
      plugins: ['typescript', 'typescript-resolvers'],
      config: {
        useIndexSignature: true,
        contextType: '@/Server/context/index.js#Context',
        scalars: SCALAR_MAP_SERVER,
      },
    },
  },
};

export default config;
