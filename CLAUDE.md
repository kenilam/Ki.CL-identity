# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

How code is written follows "Code" in `Ki.CL/CLAUDE.md`.

## Commands

A Yarn 4 workspace repo with two workspaces, `Server` and `Codegen`. Node >=24.

```bash
yarn install                 # install all workspaces
yarn codegen                 # regenerate Server/types/graphql.ts from the schema.graphql files
make run                     # codegen + start Server (tsx watch, NODE_ENV=development) on PORT
make typecheck               # codegen + tsc --noEmit
make lint                    # oxlint
make words                   # this repo's English to Ki.CL-i18n at KICL_I18N_URL; words.prune a release later
make jwt.key                 # a new P-384 key for JWT_SIGNING_KEY
make user.guid EMAIL=…       # the userGUID of an account
```

There is no test runner. Verification is `make typecheck` and `make lint`. Run `yarn codegen` after editing a `Server/modules/**/*.graphql` file.

The image bundles the server with esbuild (`yarn build:server`, into `Server/dist/index.js`) and starts it with `node` alone, so no yarn or tsx process runs beside it. Server scripts run from the repo root, and the server opens its files by paths from there, because inside the bundle every module's `import.meta.url` is the bundle's own.

## What it owns

Identity owns the accounts and sessions of ki-cl.com and nothing else:

- the collections `users`, `sessions`, `user_tokens`, `registrations` and `password_changes`, one model each in `Server/data-sources/mongodb/`. No other service reads them. A service that keeps something per person keeps it by `userGUID`, and is told when the account goes (see Account deletion);
- `JWT_SIGNING_KEY`, and the JWKS at `GET /.well-known/jwks.json`;
- the account fields, all prefixed `identity` (`identitySignIn`, `identityMe`, `identityPasswordChangeUpdated`);
- the words for those fields and the emails they send, in the `identity` namespace (`Server/locales/en-US/identity.json`).

## Architecture

### Federation

Identity is a subgraph, like Ki.CL-core. [Ki.CL-api](https://github.com/kenilam/Ki.CL-api) is the api, and it composes identity from the schema identity answers itself: Apollo Federation's `{ _service { sdl } }` on `/api`, behind the client key. `Server/federation.ts` declares that field and answers the SDL, which is the module types with federation's `@link` header and leaves `_service` out. A standalone page's api reads it the same way, from `KICL_IDENTITY_URL`, so dev's identity serves this machine as it is.

Each feature is a folder in `Server/modules/` with its `schema.graphql` and `resolver.ts`. `Server/type-defs.ts` loads every `schema.graphql`. A new module adds its resolver to `Server/schema.ts`, and the server won't start while a root field has no resolver. Resolvers aren't found by a glob at runtime, because the bundle holds only the modules that are imported. Types keep the names they had in core (`MePayload`, `PasswordChange`). The api refuses a root field without a session unless it is marked `@public` (`Server/modules/auth.graphql`): `identityActivate`, `identityRegister`, `identitySignIn` and `identitySocialSignIn`.

GraphQL is served at `/api`, over HTTP and over WebSocket (`Server/sockets.ts`), with the Apollo Playground there when `APOLLO_PLAYGROUND=true`.

### Sessions and tokens

The api does every check: Turnstile, the access token, the `@public` marks. Identity checks one thing first: every request and WebSocket upgrade must carry `x-client-key` matching `KICL_CLIENT_KEY`, which the api forwards and sends on its own calls. Cloud Run lets anyone reach it, so the key is what keeps it closed, and it believes the visitor the api forwards. `Server/context/index.ts` reads `sub` from the `access_token` cookie without verifying it, since the api already has, and finds the active `User` with that `userGUID`.

Identity owns the session cookies: which ones the browser holds, how long each lasts and their attributes, and it writes them in its own `Set-Cookie` headers, which every api passes on from identity alone (`Server/helpers/cookies.ts`). A field that changes the session sets `context.authorization`, and `Server/authorization.ts` writes it on the Express response: the new `access_token`, `refresh_token` and `aud` after `identitySignIn`, `identitySocialSignIn`, `identityRegister` and `identityActivate`, or all three cleared after `identitySignOut`, `identityPasswordChangeComplete` and `identityDeleteMe`. The access token's cookie lasts as long as the token, the refresh token's as long as its session, and `aud`, the one the page reads, 400 days. The api forwards the scheme the browser reached it on as `Forwarded: proto=…`; over https the cookies are `Secure` and `SameSite=Strict`, and over plain http, such as a unit's page on this machine, `SameSite=Lax` without `Secure`. An operation on a WebSocket can't change the session.

The access token is ES384, signed with `JWT_SIGNING_KEY` in `Server/helpers/access-tokens.ts`, and lives 15 minutes. Its `kid` is the key's JWK thumbprint. The published key names its algorithm in `alg`, and everything that checks a token takes the algorithm from there, so the key always has to carry it. It carries only `sub` (the `userGUID`), `iat` and `exp`, with `typ` `at+jwt`; whether the caller is signed in comes from `users`, not the token. The refresh token is opaque: 32 random bytes, stored only as a SHA-256 hash in `sessions` with a TTL at its 8-day expiry (`Server/helpers/session.ts`, `refresh-tokens.ts`). Each renewal replaces the token in one atomic update, and the copy it replaced still works for 30 seconds, so two tabs renewing at once don't sign each other out. Signing out deletes the session; signing in, activating or registering ends the account's other sessions, and a password change or account deletion ends all of them.

Two routes serve the api's `/api/session` alone, in `Server/internal/sessions.ts`. The api verifies the access token and sends the browser's cookies and scheme on:

- `POST /internal/sessions` with `{ sub }`, the visitor whose access token the api found live, or `{}` without one, leaves the browser holding a whole session. A live token gets the `aud` its account calls for (`user` for an active account, `anon` otherwise); without one, a live refresh token is renewed; with neither it answers `{ needed: true, ended }`, `ended` when `aud` says the visitor was signed in. Otherwise `{ needed: false, ended: false }`. It never mints a refresh token for an access token alone.
- `POST /internal/sessions/new` starts a new anonymous session in place of the one the browser's refresh token belongs to. The api calls it only after identity said one is needed and its own Turnstile check passed, so identity never inspects that check.

### Account deletion

`identityDeleteMe` checks the password, ends every session, deletes the account's `password_changes` and `registrations`, announces the deletion, and deletes the `users` row last, so a step that fails leaves an account that can be signed in to and deleted again. `Server/data-sources/accounts/index.ts` publishes `{ userGUID, email, at }` with the attribute `event: account-deleted` to the Pub/Sub topic in `ACCOUNTS_TOPIC`. Every service that keeps something per person has a push subscription to its own `POST /internal/accounts/deleted` and deletes what it holds. Locally, with no topic, the same JSON is posted to `/internal/accounts/deleted` on each service in `ACCOUNTS_URLS`, and one that doesn't answer is logged.

### Password changes

`identityPasswordChangeRequest` checks the current password, keeps the new one hashed with the request, and emails a link to `MAILER_PASSWORD_CHANGE_URL` with the request and its secret after `#`. The link's page calls `identityPasswordChangeConfirm`, and the page that asked sends `identityPasswordChangeComplete`, which sets the password. `identityPasswordChangeUpdated` reads the request from Mongo every two seconds, since the link is often opened on another instance. Each step also writes the owner's notification through [Ki.CL-notifications](https://github.com/kenilam/Ki.CL-notifications) (`Server/data-sources/notifications/notify.ts`), published to `NOTIFICATIONS_TOPIC`, or posted to `NOTIFICATIONS_URL` locally. Its source is `password_changes/<id>`, its path `/`, and its words keys in the host's `common` namespace. The emails go through Gmail (`Server/data-sources/google/gmail`); without `MAILER_SERVICE`, `MAILER_USER` and `MAILER_PASSWORD`, development prints them to the console.

### Data layer

MongoDB through Mongoose, one folder per collection in `Server/data-sources/mongodb/`. Collections are snake_case plurals, named in each `model.ts`, and every field is camelCase. Path aliases only: `@/*` for the repo root (`@/Server/...`, `@/Codegen/...`), never `../`, with the `.js` extension on local imports.

### User-facing text

No sentence a person reads is written in the code. Errors, validation messages and the emails' words are in `Server/locales/en-US/identity.json` and reach [Ki.CL-i18n](https://github.com/kenilam/Ki.CL-i18n) when identity deploys (the `Words` step), or with `make words` locally. `translate('identity', key, values?)` in `Server/helpers/translate.ts` reads a string, synchronously, from the translations `Server/data-sources/i18n/words.ts` keeps in memory, and from the JSON file for English or a key Ki.CL-i18n doesn't have yet. It follows i18next for `{{name}}` values, `context`, plural forms and `$t(other_key)`. In a valibot schema use `message('validation_email')`; in an email template, `t('key')`. The request's `Accept-Language` header picks the language (`Server/middleware/accept-language.ts`, answered by Ki.CL-i18n at `KICL_I18N_URL`).

To add a string, add a key to `identity.json`, keeping the keys sorted and lower case with underscores, and read it where the message is produced, on each call. To remove one, run `make words.prune` a release after the one that stops reading it.

Not copy, and left in the code: log lines, script output, errors thrown for developers, GraphQL descriptions and machine-readable bodies such as `{ "error": "refresh_token is required" }`.

### Environment

Every value that differs between machines or deployments comes from the environment: `.env` locally, the service's variables on Cloud Run. `.env.template` lists the names and nothing else. `Server/environment.ts` is the only place the server reads them, and it stops at startup with `<NAME> is not set in .env` when one it needs is missing. No value has a default in code.

- `NODE_ENV`: `development` or `production`. `make run` and `make run.production` set it, and so does the Dockerfile.
- `PORT`: the port identity listens on. Cloud Run sets it.
- `MONGODB_ATLAS_URI` and `MONGODB_DATABASE`: the cluster and the database in it.
- `JWT_SIGNING_KEY`: the P-384 private key in PKCS#8 PEM that signs access tokens, from `make jwt.key`.
- `SALT`: the bcrypt cost for passwords and secrets.
- `KICL_CLIENT_KEY`: the key every request and WebSocket upgrade must carry in `x-client-key` (`Server/client-key.ts`), and the one identity sends to i18n and, locally, to the services it tells of a deleted account or a notice. Each environment has its own; locally it's the same value as the services and hosts on this machine. The deploy's `Words` step reads it from the secret named in the `_CLIENT_KEY_SECRET` substitution.
- `GRAPHQL_INTROSPECTION` and `APOLLO_PLAYGROUND`: optional. `true` turns on introspection, and the playground at `/api`; empty leaves them off.
- `MAILER_SERVICE`, `MAILER_USER` and `MAILER_PASSWORD`: optional. The Gmail account the emails are sent from, with an app password rather than the account's own. Without all three, development prints the emails to the console and production refuses to send.
- `MAILER_FROM`: optional. An address the account may send as, such as a no-reply alias. Empty sends as `MAILER_USER`.
- `MAILER_CONTACT`: optional. A monitored address the password-changed email tells people to write to. Empty leaves that line out.
- `MAILER_PASSWORD_CHANGE_URL`: the host's page the password-change email links to.
- `NOTIFICATIONS_TOPIC` and `NOTIFICATIONS_URL`: optional. The notifications topic in a deployment, or locally a notifications service to post to instead. With neither, no notification is sent.
- `ACCOUNTS_TOPIC` and `ACCOUNTS_URLS`: optional. The topic a deleted account is announced on in a deployment, or locally the services, comma-separated, that get the same body directly. With neither, no service is told.
- `KICL_I18N_URL`: optional. The Ki.CL-i18n service identity asks for its words and the visitor's languages, and where `make words` sends this repo's English. Empty answers everything in English. The deploy's `Words` step takes it from the `_I18N_URL` substitution.

## Writing

Comments, commit messages and docs are read by people. Keep them plain: say what and why in normal sentences, no flourishes, no rhythm tricks, no narrating what the code already shows. If it would sound odd said out loud to a teammate, rewrite it.

Text a person reads in `identity.json` links what it names, as "Writing" in Ki.CL's CLAUDE.md says: a page on the site by its path, and a source, spec, tool or web feature by its own page.
