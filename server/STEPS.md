# Backend build steps (FastAPI)

Plan for the Second Brain (mindvault) backend. Build one step at a time; each step lists its sub-steps before any code changes.

## Decisions

| Topic | Decision |
|---|---|
| Framework | FastAPI, Pydantic v2, Python 3.12, managed with `uv` |
| Database | Neon Postgres: SQLAlchemy 2 (async) and asyncpg; pooled URL for the app, direct URL for migrations |
| Migrations | Alembic (recommended; not yet confirmed) |
| Auth | JWT, with sign-up for each account; passwords hashed with Argon2 (`pwdlib`), tokens with `PyJWT` |
| Tokens in browser | Access token (~15 min) kept in memory; refresh token (~30 days) in an httpOnly cookie |
| Testing | No pytest. Static checks only (ruff); API tested manually through `/docs` |
| Existing browser data | Not imported: the backend starts empty |
| RAG / Ask AI provider | Decided later (before Step 9) |

## Step 1: Server setup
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

## Step 2: Auth (JWT)
1. `users` table: id, email (unique), name, password hash, created_at.
2. `refresh_tokens` table: id, user_id, token hash, expires_at, revoked_at.
3. Endpoints:
   - `POST /auth/register`: create the account and return an access token, with the refresh token set as a cookie
   - `POST /auth/login`: same response
   - `POST /auth/refresh`: replace the refresh cookie with a new one and return a new access token
   - `POST /auth/logout`: revoke the refresh token and clear the cookie
   - `GET /me`: the current user
4. A `current_user` dependency that reads `Authorization: Bearer <token>`. Every protected endpoint uses it, and every query filters by `user_id`.

## Step 3: Frontend auth
1. Sign-up and login pages.
2. An API client: adds the access token to requests, refreshes it automatically on a 401 response, and sends the cookie (`credentials: "include"`).
3. Logged-out users are sent to the login page.
4. Logout in the sidebar user menu; the user's real name replaces the sample user.

## Step 4: Notes API
1. `notes` table: id, user_id, workspace, kind (text/drawing), title, win, content (JSONB), plain_text, tags, created_at, updated_at.
2. Endpoints:
   - `POST /notes`, `GET /notes/{id}`, `PUT /notes/{id}`, `DELETE /notes/{id}`
   - `GET /notes?workspace=&from=&to=&kind=&tag=&win=&cursor=` (cursor pagination)
   - `PATCH /notes/{id}/win`
   - `PATCH /notes/{id}/todos/{index}`
3. Save conflict check using `updated_at`, so two open tabs can't silently overwrite each other.
4. Switch `client/src/lib/notes-store.ts` to the API.
5. Add the `/notes/[id]` page (open and edit a saved note).

## Step 5: Timeline and dashboard queries
- `GET /stats/heatmap?year=`
- `GET /stats/week` (notes, wins, streak)
- `GET /notes/recent`
- `GET /todos/open`
- `GET /notes/on-this-day`
- `GET /tags`

The browser sends its timezone, so "today", weeks and streaks match the user's local time.

## Step 6: Lists, Goals, Ideas
1. Tables and create/read/update/delete endpoints: `/lists`, `/goals`, `/ideas`.
2. Switch `lists-store.ts`, `goals-store.ts` and `ideas-store.ts` to the API.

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

## Open decisions
1. Alembic from the start (recommended) or `create_all()` for now?
2. AI provider for embeddings and answers. This sets the vector size `N` and is needed before Step 9.
3. What RAG indexes: notes only, or notes plus ideas and goals?
4. Save Ask chat history (9.6), or keep each question independent for now?
