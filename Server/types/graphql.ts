import { DateTime } from '@/Codegen/scalars.js';
import { EmailAddress } from '@/Codegen/scalars.js';
import { UUID } from '@/Codegen/scalars.js';
import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import { Context } from '@/Server/context/index.js';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  DateTime: { input: DateTime; output: DateTime; }
  EmailAddress: { input: EmailAddress; output: EmailAddress; }
  UUID: { input: UUID; output: UUID; }
};

export type ActivateInput = {
  registrationGUID: Scalars['UUID']['input'];
  secret: Scalars['String']['input'];
  userGUID: Scalars['UUID']['input'];
};

export type DeleteMeInput = {
  currentPassword: Scalars['String']['input'];
};

export type MePayload = {
  __typename?: 'MePayload';
  active?: Maybe<Scalars['Boolean']['output']>;
  aud?: Maybe<Scalars['String']['output']>;
  avatar?: Maybe<Scalars['String']['output']>;
  email?: Maybe<Scalars['EmailAddress']['output']>;
  firstName?: Maybe<Scalars['String']['output']>;
  lastName?: Maybe<Scalars['String']['output']>;
  userGUID?: Maybe<Scalars['UUID']['output']>;
};

export type Mutation = {
  __typename?: 'Mutation';
  identityActivate?: Maybe<Scalars['Boolean']['output']>;
  identityDeleteMe?: Maybe<Scalars['Boolean']['output']>;
  /** Sets the password kept with the request, once it has been confirmed. */
  identityPasswordChangeComplete?: Maybe<Scalars['Boolean']['output']>;
  /** Called from the emailed link. Any session may call it: the secret is the proof. */
  identityPasswordChangeConfirm?: Maybe<Scalars['Boolean']['output']>;
  /** Checks the current password, keeps the new one hashed, and emails the signed-in user a link to confirm the change. */
  identityPasswordChangeRequest: PasswordChange;
  identityRefreshToken?: Maybe<Scalars['Boolean']['output']>;
  identityRegister?: Maybe<Scalars['Boolean']['output']>;
  identitySignIn?: Maybe<Scalars['Boolean']['output']>;
  identitySignOut?: Maybe<Scalars['Boolean']['output']>;
  identitySocialSignIn?: Maybe<Scalars['Boolean']['output']>;
  identityUpdateMe?: Maybe<Scalars['Boolean']['output']>;
};


export type MutationIdentityActivateArgs = {
  activate: ActivateInput;
};


export type MutationIdentityDeleteMeArgs = {
  deleteMe: DeleteMeInput;
};


export type MutationIdentityPasswordChangeCompleteArgs = {
  passwordChangeComplete: PasswordChangeCompleteInput;
};


export type MutationIdentityPasswordChangeConfirmArgs = {
  passwordChangeConfirm: PasswordChangeConfirmInput;
};


export type MutationIdentityPasswordChangeRequestArgs = {
  passwordChangeRequest: PasswordChangeRequestInput;
};


export type MutationIdentityRegisterArgs = {
  register: RegisterInput;
};


export type MutationIdentitySignInArgs = {
  signIn: SignInInput;
};


export type MutationIdentitySocialSignInArgs = {
  socialSignIn: SocialSignInInput;
};


export type MutationIdentityUpdateMeArgs = {
  updateMe: UpdateMeInput;
};

export type PasswordChange = {
  __typename?: 'PasswordChange';
  expiresAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  status: PasswordChangeStatus;
};

export type PasswordChangeCompleteInput = {
  id: Scalars['ID']['input'];
};

export type PasswordChangeConfirmInput = {
  id: Scalars['ID']['input'];
  secret: Scalars['String']['input'];
};

export type PasswordChangeRequestInput = {
  currentPassword: Scalars['String']['input'];
  password: Scalars['String']['input'];
};

export enum PasswordChangeStatus {
  Confirmed = 'CONFIRMED',
  Expired = 'EXPIRED',
  Pending = 'PENDING'
}

export enum Provider {
  Apple = 'apple',
  Google = 'google'
}

export type Query = {
  __typename?: 'Query';
  identityMe?: Maybe<MePayload>;
  /** The signed-in user's request that is still waiting or confirmed, so a reloaded page can pick it up. */
  identityPasswordChange?: Maybe<PasswordChange>;
  /** Whether the emailed link can still be confirmed. Any session may ask: the secret is the proof. */
  identityPasswordChangeLink: Scalars['Boolean']['output'];
};


export type QueryIdentityPasswordChangeLinkArgs = {
  passwordChangeLink: PasswordChangeConfirmInput;
};

export type RegisterInput = {
  email: Scalars['EmailAddress']['input'];
  firstName?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
  password: Scalars['String']['input'];
};

export type SignInInput = {
  email: Scalars['EmailAddress']['input'];
  password: Scalars['String']['input'];
};

export type SocialSignInInput = {
  provider: Provider;
  token: Scalars['String']['input'];
};

export type Subscription = {
  __typename?: 'Subscription';
  /** The request's status now and on every change, until it is confirmed or expires. */
  identityPasswordChangeUpdated: PasswordChange;
};


export type SubscriptionIdentityPasswordChangeUpdatedArgs = {
  id: Scalars['ID']['input'];
};

export type UpdateMeInput = {
  firstName?: InputMaybe<Scalars['String']['input']>;
  lastName?: InputMaybe<Scalars['String']['input']>;
};

export type WithIndex<TObject> = TObject & Record<string, any>;
export type ResolversObject<TObject> = WithIndex<TObject>;

export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = ResolversObject<{
  ActivateInput: ActivateInput;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  DateTime: ResolverTypeWrapper<Scalars['DateTime']['output']>;
  DeleteMeInput: DeleteMeInput;
  EmailAddress: ResolverTypeWrapper<Scalars['EmailAddress']['output']>;
  ID: ResolverTypeWrapper<Scalars['ID']['output']>;
  MePayload: ResolverTypeWrapper<MePayload>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  PasswordChange: ResolverTypeWrapper<PasswordChange>;
  PasswordChangeCompleteInput: PasswordChangeCompleteInput;
  PasswordChangeConfirmInput: PasswordChangeConfirmInput;
  PasswordChangeRequestInput: PasswordChangeRequestInput;
  PasswordChangeStatus: PasswordChangeStatus;
  Provider: Provider;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  RegisterInput: RegisterInput;
  SignInInput: SignInInput;
  SocialSignInInput: SocialSignInInput;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  Subscription: ResolverTypeWrapper<Record<PropertyKey, never>>;
  UUID: ResolverTypeWrapper<Scalars['UUID']['output']>;
  UpdateMeInput: UpdateMeInput;
}>;

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = ResolversObject<{
  ActivateInput: ActivateInput;
  Boolean: Scalars['Boolean']['output'];
  DateTime: Scalars['DateTime']['output'];
  DeleteMeInput: DeleteMeInput;
  EmailAddress: Scalars['EmailAddress']['output'];
  ID: Scalars['ID']['output'];
  MePayload: MePayload;
  Mutation: Record<PropertyKey, never>;
  PasswordChange: PasswordChange;
  PasswordChangeCompleteInput: PasswordChangeCompleteInput;
  PasswordChangeConfirmInput: PasswordChangeConfirmInput;
  PasswordChangeRequestInput: PasswordChangeRequestInput;
  Query: Record<PropertyKey, never>;
  RegisterInput: RegisterInput;
  SignInInput: SignInInput;
  SocialSignInInput: SocialSignInInput;
  String: Scalars['String']['output'];
  Subscription: Record<PropertyKey, never>;
  UUID: Scalars['UUID']['output'];
  UpdateMeInput: UpdateMeInput;
}>;

export type PublicDirectiveArgs = { };

export type PublicDirectiveResolver<Result, Parent, ContextType = Context, Args = PublicDirectiveArgs> = DirectiveResolverFn<Result, Parent, ContextType, Args>;

export interface DateTimeScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['DateTime'], any> {
  name: 'DateTime';
}

export interface EmailAddressScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['EmailAddress'], any> {
  name: 'EmailAddress';
}

export type MePayloadResolvers<ContextType = Context, ParentType extends ResolversParentTypes['MePayload'] = ResolversParentTypes['MePayload']> = ResolversObject<{
  active?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  aud?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  avatar?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  email?: Resolver<Maybe<ResolversTypes['EmailAddress']>, ParentType, ContextType>;
  firstName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastName?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  userGUID?: Resolver<Maybe<ResolversTypes['UUID']>, ParentType, ContextType>;
}>;

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = ResolversObject<{
  identityActivate?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityActivateArgs, 'activate'>>;
  identityDeleteMe?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityDeleteMeArgs, 'deleteMe'>>;
  identityPasswordChangeComplete?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityPasswordChangeCompleteArgs, 'passwordChangeComplete'>>;
  identityPasswordChangeConfirm?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityPasswordChangeConfirmArgs, 'passwordChangeConfirm'>>;
  identityPasswordChangeRequest?: Resolver<ResolversTypes['PasswordChange'], ParentType, ContextType, RequireFields<MutationIdentityPasswordChangeRequestArgs, 'passwordChangeRequest'>>;
  identityRefreshToken?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  identityRegister?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityRegisterArgs, 'register'>>;
  identitySignIn?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentitySignInArgs, 'signIn'>>;
  identitySignOut?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType>;
  identitySocialSignIn?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentitySocialSignInArgs, 'socialSignIn'>>;
  identityUpdateMe?: Resolver<Maybe<ResolversTypes['Boolean']>, ParentType, ContextType, RequireFields<MutationIdentityUpdateMeArgs, 'updateMe'>>;
}>;

export type PasswordChangeResolvers<ContextType = Context, ParentType extends ResolversParentTypes['PasswordChange'] = ResolversParentTypes['PasswordChange']> = ResolversObject<{
  expiresAt?: Resolver<ResolversTypes['DateTime'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['ID'], ParentType, ContextType>;
  status?: Resolver<ResolversTypes['PasswordChangeStatus'], ParentType, ContextType>;
}>;

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = ResolversObject<{
  identityMe?: Resolver<Maybe<ResolversTypes['MePayload']>, ParentType, ContextType>;
  identityPasswordChange?: Resolver<Maybe<ResolversTypes['PasswordChange']>, ParentType, ContextType>;
  identityPasswordChangeLink?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<QueryIdentityPasswordChangeLinkArgs, 'passwordChangeLink'>>;
}>;

export type SubscriptionResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Subscription'] = ResolversParentTypes['Subscription']> = ResolversObject<{
  identityPasswordChangeUpdated?: SubscriptionResolver<ResolversTypes['PasswordChange'], "identityPasswordChangeUpdated", ParentType, ContextType, RequireFields<SubscriptionIdentityPasswordChangeUpdatedArgs, 'id'>>;
}>;

export interface UuidScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['UUID'], any> {
  name: 'UUID';
}

export type Resolvers<ContextType = Context> = ResolversObject<{
  DateTime?: GraphQLScalarType;
  EmailAddress?: GraphQLScalarType;
  MePayload?: MePayloadResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  PasswordChange?: PasswordChangeResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Subscription?: SubscriptionResolvers<ContextType>;
  UUID?: GraphQLScalarType;
}>;

export type DirectiveResolvers<ContextType = Context> = ResolversObject<{
  public?: PublicDirectiveResolver<any, any, ContextType>;
}>;
