from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Scholarship, User

router = APIRouter(tags=["notifications"])


@router.get("/notifications")
def deadline_notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    del user
    today = date.today()
    end_date = today + timedelta(days=7)
    scholarships = (
        db.query(Scholarship)
        .filter(Scholarship.deadline >= today, Scholarship.deadline <= end_date)
        .order_by(Scholarship.deadline.asc())
        .all()
    )
    return {
        "notifications": [
            {
                "scholarship_id": scholarship.id,
                "title": scholarship.title,
                "deadline": scholarship.deadline.isoformat(),
                "days_left": (scholarship.deadline - today).days,
                "apply_url": scholarship.apply_url,
            }
            for scholarship in scholarships
        ]
    }
