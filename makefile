codegen:
	@echo ⌛ generating...
	yarn run codegen
	@echo done

install:
	@echo ⌛ installing...
	yarn
	@echo done

lint:
	@echo ⌛ linting...
	yarn run lint
	@echo done

run:
	@echo ⌛ running development...
	yarn run development

run.production:
	@echo ⌛ running production...
	yarn run production

start:
	@echo ⌛ starting...
	yarn install && yarn run start

typecheck:
	@echo ⌛ type checking...
	yarn run typecheck
	@echo done

# A new Ed25519 key for JWT_SIGNING_KEY, printed as PKCS#8 PEM. Pipe it into
# Secret Manager rather than the terminal: make jwt.key | gcloud secrets versions add jwt-signing-key --data-file=-
jwt.key:
	@node -e "process.stdout.write(require('node:crypto').generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }))"

# The userGUID of the account with this email, for a service that is given one by hand,
# such as core's make portfolio.grant. MONGODB_DATABASE=production picks the production database.
user.guid:
	@npx tsx Server/scripts/user-guid.ts "$(EMAIL)"

# This service's record for an api on this machine, at SERVICE_URL, in the registry folder in REGISTRY.
registry.local:
	@npx tsx Server/scripts/registry.ts record

# This repo's English, sent to KICL_I18N_URL in .env the way each deploy's Words step sends it. A release later, words.prune also removes the keys the files no longer have.
words:
	@node --env-file-if-exists=.env scripts/words.mjs Server/locales

words.prune:
	@node --env-file-if-exists=.env scripts/words.mjs Server/locales prune
