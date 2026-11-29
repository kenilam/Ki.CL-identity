/** Branded, so a UUID, an email address and a plain string can't be mixed up at compile time. */
export type UUID = string & { readonly __brand: 'UUID' };
export type EmailAddress = string & { readonly __brand: 'EmailAddress' };
export type DateTime = Date & { readonly __brand: 'DateTime' };
