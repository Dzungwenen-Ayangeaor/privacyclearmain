import hashlib
import time
from collections import defaultdict, deque
from datetime import timedelta
from urllib.parse import urlparse
from sqlalchemy import Date, cast, func, select

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from . import analyzer, fetcher, models, schemas
from .config import get_settings
from .db import Base, engine, get_db
from .security import (admin_user, create_token, current_user, hash_password,
                       optional_user, verify_password)

settings = get_settings()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="PrivacyClear API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- simple in-memory rate limiter (per IP). Use Redis/gateway limits when running multiple workers.
_hits: dict[str, deque] = defaultdict(deque)


def rate_limit(request: Request, limit: int = 20, window: int = 60):
    ip = request.client.host if request.client else "unknown"
    now = time.time()
    q = _hits[ip]
    while q and q[0] < now - window:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many requests. Slow down.")
    q.append(now)


@app.get("/health")
def health():
    return {"status": "ok", "ai_enabled": bool(settings.anthropic_api_key)}


# ---------------- Auth ----------------
@app.post("/auth/register", response_model=schemas.TokenOut, status_code=201)
def register(body: schemas.RegisterIn, request: Request, db: Session = Depends(get_db)):
    rate_limit(request, limit=10)
    email = body.email.lower()
    if db.scalar(select(models.User).where(models.User.email == email)):
        raise HTTPException(409, "Email already registered")
    user = models.User(email=email, password_hash=hash_password(body.password),
                       is_admin=email in settings.admin_list)
    db.add(user)
    db.commit()
    return schemas.TokenOut(access_token=create_token(user.id))

@app.post("/auth/login", response_model=schemas.TokenOut)
def login(body: schemas.LoginIn, request: Request, db: Session = Depends(get_db)):
    rate_limit(request, limit=10)
    email = body.email.lower()
    user = db.scalar(select(models.User).where(models.User.email == email))
    ip = request.client.host if request.client else None
    ua = (request.headers.get("user-agent") or "")[:300]

    if not user or not verify_password(body.password, user.password_hash):
        if user:  # log failed attempts only for real accounts
            db.add(models.LoginEvent(user_id=user.id, email=email, ip_address=ip,
                                     user_agent=ua, success=False))
            db.commit()
        raise HTTPException(401, "Invalid email or password")

    user.last_login_at = models.utcnow()
    user.login_count = (user.login_count or 0) + 1
    db.add(models.LoginEvent(user_id=user.id, email=email, ip_address=ip,
                             user_agent=ua, success=True))
    db.commit()
    return schemas.TokenOut(access_token=create_token(user.id))


@app.get("/auth/me", response_model=schemas.UserOut)
def me(user: models.User = Depends(current_user)):
    return user


# ---------------- Analysis ----------------
@app.post("/analyze", response_model=schemas.AnalysisOut)
def analyze_policy(body: schemas.AnalyzeIn, request: Request,
                   db: Session = Depends(get_db),
                   user: models.User | None = Depends(optional_user)):
    # Anonymous users (e.g. extension without login) get a tighter limit.
    rate_limit(request, limit=30 if user else 8)

    source_url = domain = None
    if body.url:
        try:
            source_url, text = fetcher.fetch_policy_text(body.url)
        except fetcher.FetchError as e:
            raise HTTPException(422, str(e))
        domain = urlparse(source_url).hostname
    else:
        text = body.text.strip()
        if len(text) < 200:
            raise HTTPException(422, "Policy text is too short to analyze (min 200 characters).")
        if len(text) > settings.max_policy_chars * 3:
            raise HTTPException(413, "Policy text is too long.")

    content_hash = hashlib.sha256(text.encode()).hexdigest()
    existing = db.scalar(select(models.Analysis)
                         .where(models.Analysis.content_hash == content_hash)
                         .order_by(models.Analysis.id.desc()))
    if existing:  # reuse identical analyses: faster and saves AI cost
        out = schemas.AnalysisOut.model_validate(existing)
        out.cached = True
        if user and existing.user_id != user.id:  # keep it in this user's history too
            clone = models.Analysis(user_id=user.id, source_url=source_url or existing.source_url,
                                    domain=domain or existing.domain, content_hash=content_hash,
                                    score=existing.score, grade=existing.grade,
                                    summary=existing.summary, findings=existing.findings,
                                    engine=existing.engine)
            db.add(clone)
            db.commit()
            out = schemas.AnalysisOut.model_validate(clone)
            out.cached = True
        return out

    result = analyzer.analyze(text)
    row = models.Analysis(user_id=user.id if user else None, source_url=source_url,
                          domain=domain, content_hash=content_hash, **result)
    db.add(row)
    db.commit()
    return schemas.AnalysisOut.model_validate(row)


@app.get("/analyses", response_model=list[schemas.AnalysisOut])
def my_analyses(limit: int = 50, offset: int = 0, db: Session = Depends(get_db),
                user: models.User = Depends(current_user)):
    rows = db.scalars(select(models.Analysis).where(models.Analysis.user_id == user.id)
                      .order_by(models.Analysis.id.desc())
                      .limit(min(limit, 100)).offset(max(offset, 0))).all()
    return rows


@app.get("/analyses/{analysis_id}", response_model=schemas.AnalysisOut)
def get_analysis(analysis_id: int, db: Session = Depends(get_db),
                 user: models.User = Depends(current_user)):
    row = db.get(models.Analysis, analysis_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "Not found")
    return row


@app.delete("/analyses/{analysis_id}", status_code=204)
def delete_analysis(analysis_id: int, db: Session = Depends(get_db),
                    user: models.User = Depends(current_user)):
    row = db.get(models.Analysis, analysis_id)
    if not row or row.user_id != user.id:
        raise HTTPException(404, "Not found")
    db.delete(row)
    db.commit()


@app.get("/sites/{domain}", response_model=schemas.AnalysisOut)
def latest_for_domain(domain: str, db: Session = Depends(get_db)):
    """Public lookup used by the Chrome extension to show a site's latest score."""
    row = db.scalar(select(models.Analysis).where(models.Analysis.domain == domain.lower())
                    .order_by(models.Analysis.id.desc()))
    if not row:
        raise HTTPException(404, "No analysis for this domain yet")
    return row


# ---------------- Articles (public read, admin write) ----------------
@app.get("/articles", response_model=list[schemas.ArticleOut])
def list_articles(db: Session = Depends(get_db)):
    return db.scalars(select(models.Article).where(models.Article.published.is_(True))
                      .order_by(models.Article.id.desc())).all()


@app.get("/articles/{slug}", response_model=schemas.ArticleOut)
def get_article(slug: str, db: Session = Depends(get_db)):
    row = db.scalar(select(models.Article).where(models.Article.slug == slug,
                                                 models.Article.published.is_(True)))
    if not row:
        raise HTTPException(404, "Not found")
    return row


@app.post("/admin/articles", response_model=schemas.ArticleOut, status_code=201)
def create_article(body: schemas.ArticleIn, db: Session = Depends(get_db),
                   _: models.User = Depends(admin_user)):
    if db.scalar(select(models.Article).where(models.Article.slug == body.slug)):
        raise HTTPException(409, "Slug already exists")
    row = models.Article(**body.model_dump())
    db.add(row)
    db.commit()
    return row


@app.put("/admin/articles/{article_id}", response_model=schemas.ArticleOut)
def update_article(article_id: int, body: schemas.ArticleIn, db: Session = Depends(get_db),
                   _: models.User = Depends(admin_user)):
    row = db.get(models.Article, article_id)
    if not row:
        raise HTTPException(404, "Not found")
    for k, v in body.model_dump().items():
        setattr(row, k, v)
    db.commit()
    return row


@app.delete("/admin/articles/{article_id}", status_code=204)
def delete_article(article_id: int, db: Session = Depends(get_db),
                   _: models.User = Depends(admin_user)):
    row = db.get(models.Article, article_id)
    if not row:
        raise HTTPException(404, "Not found")
    db.delete(row)
    db.commit()
                     # ---------------- Admin dashboard stats ----------------
@app.get("/admin/stats")
def admin_stats(db: Session = Depends(get_db), _: models.User = Depends(admin_user)):
    now = models.utcnow()

    def signups_since(days: int) -> int:
        return db.scalar(select(func.count(models.User.id))
                         .where(models.User.created_at >= now - timedelta(days=days)))

    by_day = db.execute(
        select(cast(models.User.created_at, Date).label("day"), func.count(models.User.id))
        .where(models.User.created_at >= now - timedelta(days=30))
        .group_by("day").order_by("day")
    ).all()

    return {
        "total_users": db.scalar(select(func.count(models.User.id))),
        "signups_24h": signups_since(1),
        "signups_7d": signups_since(7),
        "signups_30d": signups_since(30),
        "logins_24h": db.scalar(select(func.count(models.LoginEvent.id)).where(
            models.LoginEvent.success.is_(True),
            models.LoginEvent.created_at >= now - timedelta(days=1))),
        "signups_by_day": [{"day": str(d), "count": c} for d, c in by_day],
    }


@app.get("/admin/users")
def admin_users(skip: int = 0, limit: int = 50, db: Session = Depends(get_db),
                _: models.User = Depends(admin_user)):
    rows = db.scalars(select(models.User).order_by(models.User.id.desc())
                      .offset(max(skip, 0)).limit(min(limit, 200))).all()
    return [{"id": u.id, "email": u.email, "created_at": u.created_at,
             "last_login_at": u.last_login_at, "login_count": u.login_count,
             "is_admin": u.is_admin} for u in rows]


@app.get("/admin/logins")
def admin_logins(limit: int = 100, db: Session = Depends(get_db),
                 _: models.User = Depends(admin_user)):
    rows = db.scalars(select(models.LoginEvent).order_by(models.LoginEvent.id.desc())
                      .limit(min(limit, 500))).all()
    return [{"email": e.email, "ip_address": e.ip_address, "user_agent": e.user_agent,
             "success": e.success, "created_at": e.created_at} for e in rows]
