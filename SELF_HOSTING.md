# Self-hosting notes

## Repository contents

Commit these files and directories:

- `app/`, `db/`, `drizzle/`, `scripts/`, `build/`, `components/`, `hooks/`, and `lib/`
- `public/`, including all HTML, audio, font, JavaScript, and other media used by the review screens
- `package.json` and `package-lock.json`
- framework and build configuration such as `next.config.ts`, `drizzle.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `tsconfig.json`, `vite.config.ts`, and `cloudflare-env.d.ts`
- `.env.example`, `.gitignore`, and `.npmrc`

Do not commit:

- `.dev.vars`, `.env`, or any other file containing real secrets
- `node_modules/`, `dist/`, `.next/`, `.vinext/`, `.wrangler/`, or `.sites-runtime/`
- deployment archives such as `aigepromo-site-v6.tar.gz`
- local database state, logs, editor files, and OS metadata

The `public/` directory is about 104 MB and is required at runtime. Its largest file is about 6.6 MB, so the current files fit normal Git hosting limits without Git LFS. If the media library grows substantially, move it to object storage and keep a manifest or URLs in Git.

## Secrets

Set these values in the server or deployment platform's secret manager:

```dotenv
INVITE_CODE=replace-with-a-private-invite-code
SESSION_SECRET=replace-with-at-least-32-random-bytes
ADMIN_CODE=replace-with-a-private-results-code
```

Generate the session secret with a cryptographically secure generator, for example:

```sh
openssl rand -hex 32
```

Never bake these values into a container image, source archive, or Git commit. The previously tracked `.dev.vars` values must be treated as exposed and rotated before a new deployment.

## Runtime choice

The current application is built for the Cloudflare Workers runtime and stores submissions in Cloudflare D1. It imports `cloudflare:workers` directly, so it is not currently a generic Node.js application that can be copied to a VPS and started with `node`.

There are two practical deployment paths:

1. **Your own Cloudflare account:** keep the existing Worker and D1 design. Create a D1 database, apply all SQL migrations in `drizzle/` in filename order, bind it as `DB`, set the three secrets above, build, and deploy the Worker. This requires the least application change.
2. **Your own Linux server or container:** add a Node deployment target and replace the D1 adapter in `db/index.ts` with SQLite or PostgreSQL. Persist the database outside the container, then run the generated Node server behind a TLS reverse proxy. This is a code migration; the current `npm start` command is a local Wrangler preview and should not be used as a production server.

Back up the production database separately. Database contents and reviewer submissions do not belong in Git.

## Platform-specific files

`.openai/hosting.json` and the Sites helper code are needed only for the existing ChatGPT Sites deployment. Keep them tracked while that deployment remains in use. A dedicated self-host-only fork can remove them after its own runtime configuration is complete.
