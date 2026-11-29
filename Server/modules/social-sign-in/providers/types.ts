import type { IUser } from '@/Server/data-sources/mongodb/users/model.js';

export type SocialUserInfo = Pick<
  IUser,
  'email' | 'firstName' | 'lastName' | 'avatar'
>;
