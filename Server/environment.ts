import 'dotenv/config';

function required(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is not set in .env`);
  }

  return value;
}

function optional(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

export const PORT = Number(required('PORT'));
export const MONGODB_ATLAS_URI = required('MONGODB_ATLAS_URI');
export const MONGODB_DATABASE = required('MONGODB_DATABASE');
export const JWT_SIGNING_KEY = required('JWT_SIGNING_KEY');
export const SALT = Number(required('SALT'));
export const KICL_CLIENT_KEY = required('KICL_CLIENT_KEY');
export const MAILER_PASSWORD_CHANGE_URL = required(
  'MAILER_PASSWORD_CHANGE_URL'
);
export const GRAPHQL_INTROSPECTION =
  optional('GRAPHQL_INTROSPECTION') === 'true';
export const APOLLO_PLAYGROUND = optional('APOLLO_PLAYGROUND') === 'true';
export const MAILER_SERVICE = optional('MAILER_SERVICE');
export const MAILER_USER = optional('MAILER_USER');
export const MAILER_PASSWORD = optional('MAILER_PASSWORD');
export const MAILER_FROM = optional('MAILER_FROM');
export const MAILER_CONTACT = optional('MAILER_CONTACT');
export const NOTIFICATIONS_TOPIC = optional('NOTIFICATIONS_TOPIC');
export const NOTIFICATIONS_URL = optional('NOTIFICATIONS_URL');
export const ACCOUNTS_TOPIC = optional('ACCOUNTS_TOPIC');
export const ACCOUNTS_URLS = optional('ACCOUNTS_URLS');
export const KICL_I18N_URL = optional('KICL_I18N_URL');
