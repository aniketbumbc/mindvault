# Deploying Manova on a VPS (Docker)

Three containers on one VPS. The database stays on Neon.

```
Internet ──443──▶ caddy (HTTPS, automatic certificates)
                   ├─ manovabrain.com      ─▶ web:3000  (Next.js)
                   └─ api.manovabrain.com  ─▶ api:8000  (FastAPI) ─▶ Neon Postgres
```

Files: `docker-compose.yml`, `Caddyfile`, `.env.example` (root), `client/Dockerfile`, `server/Dockerfile`.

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

The Next.js build needs about 2 GB of RAM. On a 1 GB VPS, add swap first:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Ports 80 and 443 must be free (stop any Nginx/Apache already running on them).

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

The first build takes a few minutes. Then run the database migrations:

```bash
docker compose run --rm api alembic upgrade head
```

## 6. Check

```bash
docker compose ps                         # all three "running"; api "healthy"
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

## Useful commands

```bash
docker compose logs -f api        # API logs (also: web, caddy)
docker compose restart api        # restart one service
docker compose down               # stop everything (certificates are kept in the caddy_data volume)
docker compose run --rm api alembic current   # which migration the database is on
```

## Notes

- **Changing the API domain** means rebuilding the web image: `NEXT_PUBLIC_API_URL` is baked into the browser code at build time.
- **Backups:** the data is in Neon. Neon keeps history for point-in-time restore; check your plan's retention.
- **Certificates** live in the `caddy_data` Docker volume. Don't delete it, or Caddy has to request new ones (there are rate limits).
