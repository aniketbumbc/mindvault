# Deploying Manova on a VPS (Docker)

Two containers on a VPS that already runs a shared Caddy (`caddy-proxy`, in the blog project) on the external Docker network `web`. The database stays on Neon.

```
Internet ──443──▶ existing caddy (HTTPS, automatic certificates)
                   ├─ manovabrain.com      ─▶ manova-web:3000  (Next.js)
                   └─ api.manovabrain.com  ─▶ manova-api:8000  (FastAPI) ─▶ Neon Postgres
```

Files: `docker-compose.yml`, `.env.example` (root), `client/Dockerfile`, `server/Dockerfile`.

## 1. DNS (at your domain registrar)

Add three **A records** pointing to the VPS's public IP:

| Name | Type | Value |
|---|---|---|
| `@` (manovabrain.com) | A | VPS IP |
| `www` | A | VPS IP |
| `api` | A | VPS IP |

Wait until `ping api.manovabrain.com` shows the VPS IP. Caddy can't get certificates before that.

## 2. Prepare the VPS (once)

Ubuntu/Debian, logged in as a user with `sudo`:

```bash
# Docker and the compose plugin
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER        # log out and back in after this

# Firewall: SSH, HTTP, HTTPS only
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw enable
```

(Skip this if Docker and the firewall are already set up for your other sites.)

The Next.js build needs about 2 GB of RAM. On a 1 GB VPS, add swap first:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```


## 3. Get the code

```bash
git clone <your repo URL> manova
cd manova
```

## 4. Environment files (never commit these)

**Root `.env`:** the domains.

```bash
cp .env.example .env
nano .env          # WEB_DOMAIN=manovabrain.com, API_DOMAIN=api.manovabrain.com
```

**`server/.env.production`:** the API settings.

```bash
cp server/.env.example server/.env.production
nano server/.env.production
```

Set these for production:

| Variable | Production value |
|---|---|
| `APP_ENV` | `production` (hides `/docs`) |
| `DATABASE_URL` | Neon **pooled** URL (host has `-pooler`) |
| `DATABASE_URL_DIRECT` | Neon **direct** URL (no `-pooler`), used by migrations |
| `JWT_SECRET` | a new secret: `openssl rand -hex 32` (not the development one) |
| `COOKIE_SECURE` | `true` |
| `CORS_ORIGINS` | `https://manovabrain.com` |

Tip: create a separate Neon **branch** (or project) for production, so development data stays apart.

## 5. Build and start

```bash
docker compose up -d --build
```

## 6. Add Manova to the shared Caddy

Add these blocks to the shared Caddyfile (the one in the blog project folder, mounted into `caddy-proxy`):

```
manovabrain.com {
    encode zstd gzip
    reverse_proxy manova-web:3000
}

www.manovabrain.com {
    redir https://manovabrain.com{uri} permanent
}

api.manovabrain.com {
    encode zstd gzip
    reverse_proxy manova-api:8000
}
```

`manova-web` and `manova-api` are the containers' names on the `web` network (set in `docker-compose.yml`). Then reload Caddy:

```bash
docker exec caddy-proxy caddy reload --config /etc/caddy/Caddyfile
```

(Or `docker restart caddy-proxy`.) Caddy then gets HTTPS certificates for the new domains.

The first build takes a few minutes. Then run the database migrations:

```bash
docker compose run --rm api alembic upgrade head
```

## 7. Check

```bash
docker compose ps                         # web and api "running"; api "healthy"
curl https://api.manovabrain.com/health   # {"status":"ok","database":"ok"}
```

Open https://manovabrain.com, create an account and log in.

## Updating to a new version

```bash
cd manova
git pull
docker compose up -d --build
docker compose run --rm api alembic upgrade head   # only if the update has new migrations
docker image prune -f                               # remove old images
```

## Auto-deploy on push (GitHub Actions)

`.github/workflows/deploy.yml` runs on every push to `main`: it logs in to the VPS over SSH and runs
`git pull`, `docker compose up -d --build` and `alembic upgrade head`. Set it up once:

**1. Make a deploy key on the VPS** (as the user that owns `~/projects/mindvault`):

```bash
ssh-keygen -t ed25519 -f ~/.ssh/github_deploy -N "" -C "github-actions-deploy"
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/github_deploy          # the private key: copy all of it, for the next step
```

**2. Add repository secrets** on GitHub: repo → Settings → Secrets and variables → Actions → New repository secret.

| Secret | Value |
|---|---|
| `VPS_HOST` | the VPS IP, e.g. `187.127.138.129` |
| `VPS_USER` | the SSH user, e.g. `blogsite` |
| `VPS_SSH_KEY` | the whole private key from step 1, including the `-----BEGIN` and `-----END` lines |
| `VPS_PORT` | only if SSH isn't on port 22 |

**3. Test it:** repo → Actions → Deploy → Run workflow (or push to `main`) and watch the log.

Notes:
- The user in `VPS_USER` must be able to run `docker` without `sudo` (it's in the `docker` group).
- The VPS's `.env` and `server/.env.production` stay on the VPS; the workflow never touches them.
- `git pull --ff-only` fails if someone edited tracked files on the VPS. Keep changes in Git, not on the server.

## Useful commands

```bash
docker compose logs -f api        # API logs (also: web); Caddy: docker logs caddy-proxy
docker compose restart api        # restart one service
docker compose down               # stop Manova (the shared Caddy keeps running)
docker compose run --rm api alembic current   # which migration the database is on
```

## Notes

- **Changing the API domain** means rebuilding the web image: `NEXT_PUBLIC_API_URL` is baked into the browser code at build time.
- **Backups:** the data is in Neon. Neon keeps history for point-in-time restore; check your plan's retention.
- **Certificates** are kept by the shared Caddy, in its data volume.
