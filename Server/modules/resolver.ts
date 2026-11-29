import {
  DateTimeResolver,
  EmailAddressResolver,
  UUIDResolver,
} from 'graphql-scalars';

const resolvers = {
  DateTime: DateTimeResolver,
  EmailAddress: EmailAddressResolver,
  UUID: UUIDResolver,
};

export { resolvers };
