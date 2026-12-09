import logging

from fastapi import APIRouter, Depends, HTTPException

from app.auth import get_current_user
from app.models import User
from app.schemas import EssayRequest, EssayResponse
from app.services.gemini import provider_error_message, review_essay

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/essay", tags=["essay helper"])


@router.post("/review", response_model=EssayResponse)
def review_statement(payload: EssayRequest, _: User = Depends(get_current_user)):
    try:
        return review_essay(payload.draft, language=payload.language)
    except Exception as error:
        logger.exception("Essay review request failed")
        raise HTTPException(status_code=502, detail=provider_error_message(error)) from error
