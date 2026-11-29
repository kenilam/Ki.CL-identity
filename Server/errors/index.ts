import { GraphQLError } from 'graphql';
import { translate } from '@/Server/helpers/translate.js';

const refusal = (code: string, message: string) => {
  return new GraphQLError(message, { extensions: { code } });
};

export const BadUserInput = (message: string) => {
  return refusal('BAD_USER_INPUT', message);
};

export const ExistingRecord = (message: string) => {
  return refusal('EXISTING_RECORD', message);
};

export const Forbidden = (message: string) => {
  return refusal('FORBIDDEN', message);
};

export const NotFound = (message: string) => {
  return refusal('NOT_FOUND', message);
};

export const TooManyRequests = (message: string) => {
  return refusal('TOO_MANY_REQUESTS', message);
};

// The default is read on every call, because the text can change in the database while the server runs.
export const Unauthenticated = (
  message = translate('identity', 'error_unauthenticated')
) => {
  return refusal('UNAUTHENTICATED', message);
};

export const Unavailable = (message: string) => {
  return refusal('SERVICE_UNAVAILABLE', message);
};
