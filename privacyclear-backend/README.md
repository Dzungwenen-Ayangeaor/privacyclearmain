# PrivacyClear Backend (FastAPI)

AI-powered privacy policy analysis API. Works without an AI key (rule-based fallback); add
`ANTHROPIC_API_KEY` for AI analysis.

## Run locally
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit SECRET_KEY etc.
uvicorn app.main:app --reload
# docs: http://localhost:8000/docs
pytest                      # run tests
```

## Docker
```bash
docker build -t privacyclear-api . && docker run -p 8000:8000 --env-file .env privacyclear-api
```

## Endpoints
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /health | no | Status + whether AI is enabled |
| POST | /auth/register, /auth/login | no | Get a bearer token |
| GET | /auth/me | yes | Current user |
| POST | /analyze | optional | Body: `{"url": "..."}` or `{"text": "..."}`; saved to history if logged in |
| GET | /analyses, /analyses/{id} | yes | Your history |
| DELETE | /analyses/{id} | yes | Delete one |
| GET | /sites/{domain} | no | Latest score for a domain (for the extension) |
| GET | /articles, /articles/{slug} | no | Public articles |
| POST/PUT/DELETE | /admin/articles | admin | Manage articles |

## Before going to production
- Set a long random `SECRET_KEY`; set `ADMIN_EMAILS` to your email.
- Use Postgres (`DATABASE_URL`, add `psycopg[binary]` to requirements).
- Set `CORS_ORIGINS` to your dashboard domain and Chrome extension ID.
- The rate limiter is in-memory (per process); use a gateway/Redis if you run several workers.
- Add Alembic migrations once the schema stabilizes (tables are auto-created for now).
