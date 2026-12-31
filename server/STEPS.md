# Backend build steps (FastAPI)

Plan for the Second Brain (mindvault) backend. Build one step at a time; each step lists its sub-steps before any code changes.

**Status:** Steps 1–6 done. Next: Step 7.

## Decisions

| Topic | Decision |
|---|---|
| Framework | FastAPI, Pydantic v2, Python 3.12, managed with `uv` |
| Database | Neon Postgres: SQLAlchemy 2 (async) and asyncpg; pooled URL for the app, direct URL for migrations |
| Migrations | Alembic from the start; autogenerate plus ruff on new files; renames written by hand so data is kept |
| Auth | JWT, with sign-up for each account; passwords hashed with Argon2 (`pwdlib`), tokens with `PyJWT` |
| Tokens in browser | Access token (~15 min) kept in memory; refresh token (~30 days) in an httpOnly cookie |
| Refresh tokens | Rotated on every refresh; reusing a revoked one revokes all of that user's tokens |
| API JSON | snake_case everywhere; the client maps it to its camelCase types |
| Deleting notes | Soft delete into a trash you can restore from; emptied automatically after 30 days |
| Local days | Stats endpoints take the browser's IANA timezone (`?tz=`) and group by local day in SQL |
| Goals, Ideas, Lists | Personal only (no workspace column); saved one item at a time; list items in their own table, ordered by creation |
| Testing | No pytest. Static checks only (ruff); API tested manually through `/docs` |
| Existing browser data | Not imported: the backend starts empty |
| RAG / Ask AI provider | Decided later (before Step 9) |

## Step 1: Server setup (done)
1. Create the project with `uv`: FastAPI, Uvicorn, SQLAlchemy, asyncpg, Alembic, pydantic-settings, PyJWT, pwdlib, and ruff (dev).
2. Folder layout:
   ```
   server/app/
     main.py      # app, CORS for the Next.js address, routers
     config.py    # settings from .env
     db.py        # Neon connection, session per request
     models/      # tables
     schemas/     # request/response shapes
     routers/     # health, auth, notes, ...
     services/    # business logic
   server/alembic/  # migrations
   ```
3. `.env.example`: `DATABASE_URL`, `DATABASE_URL_DIRECT`, `JWT_SECRET`, token lifetimes, `CORS_ORIGINS`.
4. `GET /health`: also checks the Neon connection.
5. Alembic set up to use the direct Neon URL.
6. Run command in the README: `uv run uvicorn app.main:app --reload`.

## Step 2: Auth (JWT) (done)
1. `users` table: id (UUID), email (unique), name, password hash, created_at.
2. `refresh_tokens` table: id, user_id, token hash, expires_at, revoked_at.
3. Endpoints:
   - `POST /auth/register`: create the account only (201, returns the user; no token or cookie). The user then logs in.
   - `POST /auth/login`: return an access token, with the refresh token set as a cookie
   - `POST /auth/refresh`: replace the refresh cookie with a new one and return a new access token
   - `POST /auth/logout`: revoke the refresh token and clear the cookie
   - `GET /me`: the current user
4. A `current_user` dependency that reads `Authorization: Bearer <token>`. Every protected endpoint uses it, and every query filters by `user_id`.

## Step 3: Frontend auth (done)
1. Sign-up and login pages (separate route group). After sign-up, go to the login page. Password 8–15 characters.
2. An API client: adds the access token to requests, refreshes it automatically on a 401 response, and sends the cookie (`credentials: "include"`).
3. Logged-out users are sent to the login page.
4. Logout in the sidebar user menu; the user's real name replaces the sample user.

## Step 4: Notes API (done)
1. `notes` table: id, user_id, workspace, kind (text/drawing), title, bookmarked, content (JSONB), plain_text, tags, created_at, updated_at, deleted_at.
   - The server builds `plain_text` from the Tiptap content (the client's value is ignored).
   - A drawing's Excalidraw scene is stored parsed in the same `content` column.
   - "Wins" were renamed to bookmarks (column `win` → `bookmarked`, renamed by migration).
2. Endpoints:
   - `POST /notes`, `GET /notes/{id}`, `PUT /notes/{id}`, `DELETE /notes/{id}`
   - `GET /notes?workspace=&from=&to=&kind=&tag=&bookmarked=&cursor=` (cursor pagination)
   - `PATCH /notes/{id}/bookmark`
   - `PATCH /notes/{id}/todos/{index}`
   - Trash: `GET /notes/trash`, `POST /notes/{id}/restore`, `DELETE /notes/{id}/forever`, `DELETE /notes/trash` (empty trash)
   - Bookmarking and ticking to-dos don't change `updated_at`.
3. Save conflict check using `updated_at`, so two open tabs can't silently overwrite each other.
4. Switch `client/src/lib/notes-store.ts` to the API.
5. Add the `/notes/[id]` page (open and edit a saved note).
6. Bookmarks in the UI: toggle on notes and in the editor, a `/bookmarks` page, and a Home card.
7. Not done yet: delete, trash and restore in the UI (the API is ready).

## Step 5: Timeline and dashboard queries (done)
1. Timezone: stats take a required `?tz=` (IANA, e.g. `Europe/London`), checked by `TimezoneDep`; 422 if unknown.
2. Stats service and router; every figure uses the same filters as `GET /notes` (`note_filters`).
3. `GET /stats/heatmap?year=&tz=&workspace=&kind=&tag=&bookmarked=`: notes per local day.
4. `GET /stats/week?tz=&date=&workspace=`: Mon–Sun counts, notes, bookmarks, streak.
5. `GET /notes/recent`: skipped. Home still sorts recently edited notes in the browser.
6. `GET /todos/open?workspace=`: every open to-do (the Home card scrolls).
7. `GET /tags?workspace=`: every tag, A–Z.
8. `client/src/lib/notes-store.ts` uses these endpoints (same function signatures).

Also skipped: `GET /notes/on-this-day`. The Timeline already gets those notes with two small `GET /notes?from=&to=` calls.
Possible later: an index on `updated_at` if recently edited moves to the server.

## Step 6: Lists, Goals, Ideas (done)
1. Tables (migration `f82a12af5242`), each row belongs to a user:
   - `goals`: title, done (was current, target, unit, due_date; simplified in migration 791bc2316fca).
   - `ideas`: text, tags, status (new/exploring/parked), pinned.
   - `lists`: name. `list_items`: list_id (deleted with its list), text, done.
2. Schemas: `GoalIn`/`GoalOut`, `IdeaIn`/`IdeaOut`, `ListIn`, `ListItemCreate`, `ListItemUpdate` (text, done or both), `ListOut`.
3. `/goals`: `GET`, `POST`, `PUT /{id}`, `DELETE /{id}` (oldest first).
4. `/ideas`: `GET`, `POST`, `PUT /{id}`, `DELETE /{id}` (pinned first, then newest).
5. `/lists`:
   - `GET` (each list with its items, newest item first), `POST`, `PATCH /{id}` (rename), `DELETE /{id}`
   - `POST /{id}/items`, `PATCH /{id}/items/{item_id}`, `DELETE /{id}/items/{item_id}`
   - `DELETE /{id}/items/ticked`: delete every ticked item, returns `{deleted}`
   - Another user's list or item, or an item under the wrong list, is a 404.
6. Client: `goals-store.ts`, `ideas-store.ts` and `lists-store.ts` call the API; `useGoals`, `useIdeas` and `ListsCard` save each change (shown at once, re-fetched if a save fails). Starter mock data removed.

## Step 7: Drawing files
1. `POST /files` for images used in Excalidraw drawings, stored on local disk first and S3-compatible storage later.
2. Drawings store only file references. Images are not stored inside the note JSON.

## Step 8: Search
1. Postgres full-text search (`tsvector` and a GIN index) on note title and text.
2. `GET /search?q=`.

## Step 9: RAG (Ask your notes)

**9.1 Vector storage**
- Turn on the `pgvector` extension in Neon.
- `note_chunks` table: id, user_id, note_id, workspace, chunk_index, text, content_hash, embedding `vector(N)`, tsvector, created_at.
- A vector index (HNSW) for similarity search.

**9.2 Chunking**
- Text notes: split by headings and paragraphs into chunks of about 300–500 tokens, with a small overlap. Each chunk starts with the note title and date.
- Drawings: use the text labels from the Excalidraw scene.
- Optional: ideas and goals.

**9.3 Indexing**
- When a note is saved, a background task re-chunks and re-embeds it. Chunks with an unchanged `content_hash` are skipped.
- When a note is deleted, its chunks are deleted too.
- A reindex command rebuilds all chunks, for example after changing the embedding model.

**9.4 Retrieval**
- Embed the question.
- Hybrid search: vector similarity plus full-text search, merged with reciprocal rank fusion.
- Filter by user, by scope (this workspace or both), and optionally by date range.
- Keep the top 6–8 chunks; a reranker can be added later.

**9.5 Generation**
- The prompt contains the question and numbered chunks, with instructions to answer only from the notes and cite them as [1], [2], or to say the answer wasn't found.
- `POST /ask` streams the answer using server-sent events, followed by the source notes (title, date, link).

**9.6 Chat history**
- `ask_conversations` and `ask_messages` tables, so follow-up questions keep their context.

**9.7 Frontend**
- Replace the keyword placeholder in `client/src/lib/ask-service.ts` with the streaming `/ask` endpoint.

**9.8 Settings and cost controls**
- Embedding model, chat model and API keys come from `.env`.
- Per-user rate limit on `/ask`.

## Step 10: Deployment
To be planned. It sets the domains Step 11 depends on:
- Web app on `manovabrain.com`; API on `api.manovabrain.com` (same site, so cookies can be shared).
- Hosting for the Next.js app and FastAPI, production `.env`, and Neon production branch.

## Step 11: Server-side rendering after login
Today pages render their data in the browser: the access token lives only in browser memory and the refresh cookie only goes to the API's `/auth/*`, so the Next.js server can't tell who the user is. This step lets the Next.js server render pages with the user's data.

**11.1 Session cookie the Next.js server can read**
- Same site (preferred, needs Step 10's domains): the API sets its cookies for `.manovabrain.com`, so `manovabrain.com` receives them too.
- Or Next.js as a middle layer: Next.js route handlers log in, keep the token in their own httpOnly cookie, and forward calls to FastAPI.

**11.2 Server API helper**
- A server-only version of `apiFetch` that reads the cookie with `cookies()`, sends the token to FastAPI, and refreshes it when it expires.

**11.3 Login check on the server**
- A Next.js `proxy` sends logged-out visitors to `/login` before the page renders; the browser-side `AuthGuard` goes away.

**11.4 Pages fetch on the server**
- Home, Today, Timeline, Bookmarks, Goals, Ideas and Lists load their data in server components, inside `<Suspense>` (reading cookies makes a route dynamic under Cache Components).
- The browser stores stay for changes (save, tick, delete), and the page refreshes its server data after them.

**11.5 Security**
- Cookies `httpOnly`, `Secure`, `SameSite=Lax`.
- CSRF check on requests that change data, because a cookie is sent automatically.

**11.6 Check**
- First load shows data without loaders; logging out on one tab logs out the others; an expired token refreshes on the server.

## Step 12: Forgot password
Users who forget their password get a one-time link by email and set a new one. Nothing sends email yet, so this step adds that first.

Flow: login page → "Forgot password?" → enter email → email with a link (10 min) → `manovabrain.com/reset-password#token=…` → new password → logged out everywhere → log in.

**12.1 Email setup**
- Email provider (suggested: Resend; or Postmark, Brevo, AWS SES).
- DNS: today the domain says it sends no email (`v=spf1 -all`, `DMARC p=reject`), so add the provider's SPF and DKIM records, ideally on a subdomain such as `send.manovabrain.com`. Sender: `no-reply@manovabrain.com`.
- Settings: `EMAIL_API_KEY`, `EMAIL_FROM`, `APP_URL` (builds the link). In development, log the link instead of sending.

**12.2 `password_reset_tokens` table** (migration)
- id, user_id (cascade delete), token_hash (SHA-256, unique), expires_at, used_at, created_at.
- Only the hash is stored; the token itself exists only in the email.

**12.3 `POST /auth/forgot-password` `{ email }`**
- Always 204, whether or not the account exists (no way to test which emails have accounts).
- If it exists: cancel older links, create a random token (`secrets.token_urlsafe(32)`), store its hash, send the email in the background (same response time either way).
- Rate limit: at most 3 requests per email per hour.

**12.4 `POST /auth/reset-password` `{ token, new_password }`**
- Find the hash; it must not be expired or used.
- Hash the new password (Argon2, 8–15 characters like sign-up), mark the link used, revoke all refresh tokens.
- 400 "This link is invalid or has expired" otherwise.

**12.5 Email**
- Short Manova email: "Reset password" button, "expires in 10 minutes", "If you didn't ask for this, ignore this email."

**12.6 Client pages**
- Login: "Forgot password?" link.
- `/forgot-password`: email field → always shows "If an account exists for that email, we've sent a link."
- `/reset-password`: reads the token from the URL `#` part (never reaches server logs; no `searchParams` under Cache Components); new password + confirm with the eye icon; success → `/login` with "Password changed"; bad link → "This link has expired" and a button to request a new one.

**12.7 Deploy and check**
- Email settings in `server/.env.production` on the VPS; migration runs on deploy.
- Check: the email arrives (not in spam); reset then log in works; an old or reused link fails; other devices are logged out.

## Open decisions
1. AI provider for embeddings and answers. This sets the vector size `N` and is needed before Step 9.
2. What RAG indexes: notes only, or notes plus ideas and goals?
3. Save Ask chat history (9.6), or keep each question independent for now?
4. SSR session (11.1): same-site cookie on `.manovabrain.com`, or Next.js as a middle layer?
5. Forgot password (12.1): email provider (Resend or other)?
6. Reset link lifetime: decided, 10 minutes (`PASSWORD_RESET_EXPIRE_MINUTES`).
7. After a reset: log out all devices (planned) or only this one?
