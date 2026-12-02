# Linux self-hosting

## Runtime

The production application is a standard Next.js Node server. It uses Node's built-in SQLite driver, so no database server or native npm database package is required.

Requirements:

- Node.js 22.13 or newer, or Docker with Compose
- a persistent writable directory for the SQLite database
- a TLS reverse proxy such as Nginx or Caddy
- enough disk space for the repository's static media plus about 0.8 GB of lesson videos in `media/` (copied with `scripts/push-media.sh`)

## Files to commit

Commit the application source, `public/`, `package.json`, `package-lock.json`, `Dockerfile`, `compose.yaml`, `.dockerignore`, `.env.example`, `deploy/`, and configuration files.

Do not commit `.env`, `.env.local`, `.dev.vars`, `data/`, build output, dependencies, deployment archives, or database backups. Reviewer submissions belong in the SQLite database and should be backed up separately.

## Environment

The server requires:

| Variable | Purpose |
| --- | --- |
| `INVITE_CODE` | Code reviewers enter before accessing the site |
| `SESSION_SECRET` | HMAC key for signed session cookies; use at least 32 random bytes |
| `ADMIN_CODE` | Code used to view `/results` |
| `DATABASE_PATH` | SQLite path; defaults to `./data/aigepromo.sqlite` |
| `PORT` | HTTP port; defaults to `3000` |
| `MEDIA_DIR` | Folder holding `lessons/<id>.mp4` and posters; defaults to `./media` (not in git, see README) |

Secrets are read only on the server and are not included in the browser bundle.

## Docker deployment

1. Copy `.env.example` to `.env` and set the three secrets.
2. Run `docker compose up -d --build`.
3. Put Nginx or Caddy in front of `127.0.0.1:3000` and enable HTTPS.
4. Back up the `aige_data` volume regularly. Stop the application before directly copying the SQLite files, or use SQLite's online backup mechanism.

The container runs as an unprivileged user and stores SQLite data in the `/data` volume. The application enables SQLite WAL mode and a busy timeout. This setup is intended for one application instance. Multiple replicas should use a shared server database such as PostgreSQL instead of one SQLite file.

## Direct Node deployment

```sh
npm ci
npm run build
mkdir -p /var/lib/aigepromo
DATABASE_PATH=/var/lib/aigepromo/aigepromo.sqlite \
INVITE_CODE=... \
SESSION_SECRET=... \
ADMIN_CODE=... \
npm start
```

Run the process under systemd, another process supervisor, or a container restart policy. Do not expose port 3000 directly to the public internet; proxy it through a TLS-enabled web server.

## pm2 deployment

`deploy/ecosystem.config.cjs` reads secrets from a `.env` file in the repo root (the same file used for Docker deployment) and runs the standalone server as a single pm2-managed process.

```sh
npm ci
npm run build
cp .env.example .env   # fill in INVITE_CODE, SESSION_SECRET, ADMIN_CODE
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup            # follow the printed command once, to start pm2 on boot
```

Put Nginx or Caddy in front of `127.0.0.1:3040` using [deploy/nginx.conf.example](./deploy/nginx.conf.example) and enable HTTPS.

To deploy an update:

```sh
git pull
npm ci
npm run build
pm2 restart aigepromo
```

Keep this to one pm2 instance; SQLite is not safe for multiple instances writing the same file (see Docker section above).

## Existing hosted data

The previous hosted version used Cloudflare D1. Deploying this repository creates a new empty SQLite database. Existing D1 responses are not copied automatically; export and import them separately if they need to be preserved.

The previously tracked `.dev.vars` file remains present in older Git history. Rotate all three secret values before publishing this repository or deploying it to a new server.

## Aliyun 邀请码模式

`aigepromo.thisnexus.cn` 的 Nginx 配置按请求检查 `/etc/thisnexus/aigepromo-invite-only.enabled`。该文件存在时，访客使用应用邀请码进入，评审素材校验邀请会话，结果仍需管理员查看码。移走该文件即可恢复 Microsoft 教师 SSO；重新创建即可切回邀请码模式。
