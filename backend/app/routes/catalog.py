from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Scholarship, StudentProfile, User
from app.schemas import ScholarshipRead
from app.services.matcher import score_scholarship

router = APIRouter(prefix="/scholarships", tags=["scholarships"])


@router.get("", response_model=list[ScholarshipRead])
def list_scholarships(_: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Scholarship).order_by(Scholarship.title.asc()).all()


@router.get("/{scholarship_id}/eligibility")
def check_eligibility(
    scholarship_id: int,
    language: str = Query(default="en", pattern="^(en|hi)$"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scholarship = db.get(Scholarship, scholarship_id)
    if scholarship is None:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    profile = db.query(StudentProfile).filter_by(user_id=user.id).first()
    result = score_scholarship(scholarship, profile, today=date.today())
    eligible = result["eligible"]
    almost = result["almost_eligible"]
    gaps = result["missing_or_failed"]
    if language == "hi":
        if eligible:
            summary = "आपकी दी गई प्रोफ़ाइल इस छात्रवृत्ति की सूचीबद्ध पात्रता शर्तों से मेल खाती है।"
        elif almost:
            summary = "आपकी प्रोफ़ाइल इस छात्रवृत्ति के करीब है, लेकिन आवेदन से पहले नीचे दी गई शर्तें जाँचें।"
        else:
            summary = "दी गई जानकारी के आधार पर यह छात्रवृत्ति अभी आपकी प्रोफ़ाइल से मेल नहीं खाती।"
        gap_labels = {
            "state": "राज्य",
            "category": "श्रेणी",
            "income": "पारिवारिक आय",
            "marks": "अंक",
            "education_level": "शिक्षा स्तर",
            "field_of_study": "अध्ययन क्षेत्र",
        }
        details = [
            f"{gap_labels.get(key, key)}: {'मेल खाता है' if value['status'] == 'match' else ('जानकारी चाहिए' if value['status'] == 'unknown' else 'मेल नहीं खाता')}"
            for key, value in result["criteria_breakdown"].items()
        ]
    else:
        summary = (
            "Your profile matches the listed eligibility criteria."
            if eligible
            else (
                "Your profile is close to this scholarship, but review the items below before applying."
                if almost
                else "Based on the information provided, this scholarship does not currently match your profile."
            )
        )
        details = [
            f"{key.replace('_', ' ').title()}: {value['status']}"
            for key, value in result["criteria_breakdown"].items()
        ]
    return {
        "scholarship_id": scholarship.id,
        "title": scholarship.title,
        "eligible": eligible,
        "almost_eligible": almost,
        "match_score": result["match_score"],
        "summary": summary,
        "criteria": details,
        "missing_or_failed": gaps,
        "required_documents": scholarship.required_documents,
        "disclaimer": (
            "यह एक प्रारंभिक अनुमान है, आधिकारिक पात्रता निर्णय नहीं। आवेदन से पहले आधिकारिक साइट पर पुष्टि करें।"
            if language == "hi"
            else "This is an initial estimate, not an official eligibility decision. Verify on the official site before applying."
        ),
    }
