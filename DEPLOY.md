# Deploy EduFinance AI

This guide deploys the FastAPI backend to Render, PostgreSQL to Neon, and the
React/Vite frontend to Vercel. Do not commit `.env` files or put backend
credentials in Vercel variables.

## 1. Create the Neon PostgreSQL database

1. Create a Neon project and database.
2. Copy the connection string from the Neon dashboard. The pooled connection
   string is suitable for a web service.
3. Use the complete connection URL, including its password and SSL query
   options. If Neon does not include SSL mode, add `?sslmode=require` (or
   `&sslmode=require` when the URL already has query parameters).
4. Keep this URL private. The backend accepts both `postgres://` and
   `postgresql://` schemes.

## 2. Deploy the backend to Render

Create a **Web Service** connected to this repository with these settings:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Runtime | Python |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |

Add these environment variables in the Render service settings:

| Variable | Value |
| --- | --- |
| `PYTHON_VERSION` | `3.12.8` |
| `DATABASE_URL` | Full Neon PostgreSQL connection URL from step 1 |
| `SECRET_KEY` | A new random value; generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `ALLOWED_ORIGINS` | `https://YOUR-VERCEL-PROJECT.vercel.app` (add custom domains as comma-separated origins) |
| `GEMINI_API_KEY` | Google AI Studio key; required for advisor chat and AI writing/recommendation explanations |
| `GEMINI_MODEL` | `gemini-2.5-flash` or another model enabled for that key |

Optional:

| Variable | Value |
| --- | --- |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime in minutes; defaults to `60` |
| `ADMIN_EMAIL` | Email for the optional bootstrap administrator |
| `ADMIN_PASSWORD` | Password for the optional bootstrap administrator |

Never use a real secret as a default or commit one to this repository. If the
optional admin variables are set, run `python -m app.seed` once from the Render
shell to create or promote that account.

After deploy, check:

- `https://YOUR-RENDER-SERVICE.onrender.com/health` returns `{"status":"ok"}`.
- `https://YOUR-RENDER-SERVICE.onrender.com/docs` loads the API documentation.

At startup the API creates tables and adds bundled sample scholarships or loans
only when the corresponding table is empty. Existing user and opportunity rows
are not replaced by this startup seeding.

## 3. Deploy the frontend to Vercel

1. Import the same repository into Vercel.
2. Set **Root Directory** to `frontend`.
3. Select the Vite framework preset, build command `npm run build`, and output
   directory `dist`.
4. Add this environment variable to the Vercel project:

   | Variable | Value |
   | --- | --- |
   | `VITE_API_URL` | `https://YOUR-RENDER-SERVICE.onrender.com` |

5. Deploy and note the final production domain, including any custom domain.
6. In Render, set `ALLOWED_ORIGINS` to the exact Vercel origin(s), without a
   trailing slash. For example:
   `https://your-project.vercel.app,https://www.example.com`.
7. Save the Render environment change and restart/redeploy the service.
8. Open the Vercel site and test account registration and login.

For Vercel preview deployments, add each preview origin that needs API access
to Render's comma-separated `ALLOWED_ORIGINS` value. Origins must include the
scheme (`https://`) and must match the browser's site origin exactly.

`frontend/vercel.json` rewrites frontend routes to `index.html` so direct
navigation and refreshes on React Router routes work.

## Environment variable summary

### Render backend

- Required: `DATABASE_URL`, `SECRET_KEY`, `ALLOWED_ORIGINS`.
- Required for AI features: `GEMINI_API_KEY`.
- Optional: `GEMINI_MODEL`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `ADMIN_EMAIL`,
  `ADMIN_PASSWORD`.

### Vercel frontend

- Required: `VITE_API_URL`.

`backend/.env.example` documents backend settings. Vercel's
`frontend/.env.example` is a placeholder for the Render API origin; set the
actual deployed value in the Vercel project settings.
