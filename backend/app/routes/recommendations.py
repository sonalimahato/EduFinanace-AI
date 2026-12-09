from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Scholarship, StudentProfile, User
from app.services.gemini import explain_recommendations
from app.services.matcher import match_scholarships

router = APIRouter(tags=["recommendations"])


@router.get("/recommendations")
def recommendations(
    language: str = Query(default="en", pattern="^(en|hi)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(StudentProfile).filter_by(user_id=user.id).first()
    scholarships = db.query(Scholarship).all()
    results = match_scholarships(scholarships, profile, today=date.today())
    top = results[:5]
    profile_data = {
        key: getattr(profile, key) for key in (
            "age", "state", "district", "education_level", "field_of_study",
            "marks_percentage", "family_income_annual", "category", "gender",
            "disability_status", "skills",
        )
    } if profile else {}
    enriched = explain_recommendations(profile_data, top, language=language)
    return {
        "recommendations": enriched,
        "total_candidates": len(results),
    }
