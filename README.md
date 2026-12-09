# EduFinance AI

EduFinance AI helps students explore education funding. The repository is being
reworked into a monorepo; the existing Streamlit app remains at the repository
root, with the FastAPI API in `backend/` and the React app in `frontend/`.

## Frontend (React + Vite)

The mobile-first React application is in `frontend/`. It uses Vite, Tailwind,
React Router, Axios, and lucide-react.

```powershell
Set-Location frontend
npm install
```

`VITE_API_URL` configures the backend origin. The local `start.ps1` launcher
sets it automatically. For a manual Vite run, set `VITE_API_URL` to the backend
origin before starting Vite. The app includes account registration/sign-in,
profile onboarding, scholarship and loan discovery, application tracking,
deadline notifications, and the streaming AI advisor. It also includes a loan
repayment planner, bilingual English/Hindi UI, SOP review, scholarship
eligibility checks, and an admin scholarship editor.

## Backend (FastAPI)

The backend provides JWT authentication, student profiles, scholarship
recommendations, an application tracker, deadline notifications, streaming
Gemini chat, and admin-only scholarship management.

### Setup

Use Python 3.10 or newer. From the repository root, create and activate a
virtual environment, then install the backend dependencies:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
if (-not (Test-Path backend\.env)) { Copy-Item backend\.env.example backend\.env }
```

Set a private `SECRET_KEY`, `ALLOWED_ORIGINS`, and `GEMINI_API_KEY` in
`backend/.env`. The Gemini key enables advisor chat, recommendation
explanations, and essay review.
`GEMINI_MODEL` defaults to
`gemini-3.5-flash-lite`. The backend loads `backend/.env` first; the root
`.env` remains a compatibility fallback for existing local setups.

To bootstrap an administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the
root `.env` before seeding. The seed command creates
that account or promotes the configured account to the admin role; it does not
reset an existing account's password.

### Run the API and seed data

From the repository root, run this command to open the API and frontend in
separate PowerShell windows (the execution-policy override applies only to
that PowerShell process):

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

Or, when script execution is enabled in the current PowerShell session:

```powershell
.\start.ps1
```

Use the frontend URL printed by the script (for example,
`http://127.0.0.1:5173`) to register or sign in. The script selects ports that
Windows allows the servers to bind to and keeps the frontend API URL and
`ALLOWED_ORIGINS` in sync. `/docs` is API documentation and is not needed for
normal app use.

To run only the API and seed data:

```powershell
Set-Location backend
python -m app.seed
$env:ALLOWED_ORIGINS = "http://127.0.0.1:5173"
uvicorn main:app --reload --port 8011
```

The API is available at `http://127.0.0.1:8011`; interactive API docs are at
`http://127.0.0.1:8011/docs`. To change a manually configured API port, set
`VITE_API_URL` in `frontend/.env` and add the exact frontend origin to
`ALLOWED_ORIGINS` in `backend/.env`. When using `start.ps1`, do not change these
manually; it configures both values for the selected ports.

Seed data is a small editable sample dataset (`backend/seed_data.json`) with 30
scholarship entries and 10 education-loan entries. It is not authoritative or
an endorsement. Scheme availability, amounts, eligibility, deadlines, and
application links can change: students must verify all details on the relevant
official government, bank, or provider sites before applying. Running the seed
again updates these sample records without duplicating them.

### Database

SQLite is used locally by default. To use PostgreSQL, set `DATABASE_URL` to the
Neon connection string; both `postgres://` and `postgresql://` schemes are
accepted. The PostgreSQL driver is included in `backend/requirements.txt`.
Tables are created automatically when the API starts, and sample scholarships
and loans are inserted only when their respective tables are empty.

See [DEPLOY.md](./DEPLOY.md) for deployment steps for Render, Neon, and Vercel.

### Main endpoints

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET /profiles/me`, `POST /profiles/me`, `PUT /profiles/me`,
  `DELETE /profiles/me`
- `GET /scholarships`, `GET /loans`, `GET /recommendations`
- `GET /applications`, `POST /applications`, `PATCH /applications/{id}`,
  `DELETE /applications/{id}`, `POST /applications/{id}/documents/toggle`
- `GET /notifications` (deadlines in the next seven days)
- `POST /chat` (Server-Sent Events stream; `language` is `en` or `hi`)
- `POST /essay/review` (Gemini SOP feedback and improved draft)
- `GET /scholarships/{id}/eligibility?language=en|hi`
- `GET /recommendations?language=en|hi`
- Admin-only `POST /admin/scholarships`, `PUT /admin/scholarships/{id}`,
  `DELETE /admin/scholarships/{id}`

Protected endpoints require `Authorization: Bearer <access_token>`. Student
registration always creates a student account; administrator access is
provisioned with the seed bootstrap settings.

### Tests

Run the auth and matching tests from `backend/`:

```powershell
python -m pytest -q
```

## Existing Streamlit app

The original Streamlit application remains available at the repository root.
Its existing dependencies are listed in the root `requirements.txt`; run it
with:

```powershell
python -m pip install -r requirements.txt
streamlit run app.py
```

The root application uses Google Gemini and requires an API key in its local
environment.
