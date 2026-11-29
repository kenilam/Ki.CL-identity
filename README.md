# Ki.CL-identity

The GraphQL subgraph behind ki-cl.com for accounts and sessions: registration, activation, sign-in with a password or with Google or Apple, sign-out, renewing a session, the account itself, password changes and account deletion. It owns the `users`, `sessions`, `user_tokens`, `registrations` and `password_changes` collections and the key that signs access tokens. The api, [Ki.CL-api](https://github.com/kenilam/Ki.CL-api), composes it with the other services into the one graph the site calls at `/api`, and checks every request against the JWKS this service publishes.

`make run` starts it on `PORT` from `.env`. `.env.template` lists every name the code reads, and `CLAUDE.md` says what each one is. `make jwt.key` prints a new signing key for `JWT_SIGNING_KEY`. `make registry.local` writes its record, schema included, to the registry folder in `REGISTRY`, for an api on this machine.

`make user.guid EMAIL=someone@example.com` prints the userGUID of an account, for a service that is given one by hand, such as core's `make portfolio.grant`.

## Release

A merge into `develop` runs `cloudbuild.yaml` on the `ki-cl-identity-develop` trigger, which deploys `ki-cl-identity-dev`. The Release workflow fast-forwards `main` to `develop`, and `ki-cl-identity-main` deploys `ki-cl-identity`. Each build checks the schema against the other services in the registry (`Check`), stops if the service lets anyone invoke it (`Private`), sends its English (`Words`), deploys, then publishes its record and schema to the registry (`Publish`).

The `Words` step runs `scripts/words.mjs`, which sends `Server/locales` to Ki.CL-i18n before the deploy. A failed send doesn't stop the deploy, and the nightly run fills in what's missing. Locally, `make words` sends the same files to `I18N_URL` in `.env`, and `make words.prune` removes keys a release after the code stops reading them.
