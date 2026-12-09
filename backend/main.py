import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS, GEMINI_API_KEY, GEMINI_MODEL, SECRET_KEY
from app.database import Base, engine
from app.routes import (
    applications,
    auth,
    catalog,
    chat,
    essays,
    loans,
    notifications,
    profiles,
    recommendations,
    scholarships,
)
from app.seed import seed_if_empty

logger = logging.getLogger("uvicorn.error")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info(
        "Backend configuration: SECRET_KEY set=%s, Gemini API key set=%s, model=%s",
        bool(SECRET_KEY.strip()),
        bool(GEMINI_API_KEY.strip()),
        GEMINI_MODEL,
    )
    Base.metadata.create_all(bind=engine)
    seed_if_empty()
    yield


app = FastAPI(title="EduFinance AI API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(catalog.router)
app.include_router(loans.router)
app.include_router(recommendations.router)
app.include_router(applications.router)
app.include_router(notifications.router)
app.include_router(chat.router)
app.include_router(essays.router)
app.include_router(scholarships.router)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}
