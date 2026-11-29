import type { IUser } from 'server/data-sources/mongodb/users/model.js';

export type SocialUserInfo = Pick<
  IUser,
  'email' | 'firstName' | 'lastName' | 'avatar'
>;
