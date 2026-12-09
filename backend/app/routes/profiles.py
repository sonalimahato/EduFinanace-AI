from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import StudentProfile, User
from app.schemas import StudentProfileRead, StudentProfileWrite

router = APIRouter(prefix="/profiles", tags=["student profiles"])


@router.get("/me", response_model=StudentProfileRead)
def get_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter_by(user_id=user.id).first()
    if profile is None:
        raise HTTPException(status_code=404, detail="Student profile not found")
    return profile


@router.post("/me", response_model=StudentProfileRead, status_code=status.HTTP_201_CREATED)
def create_profile(
    payload: StudentProfileWrite, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    if db.query(StudentProfile).filter_by(user_id=user.id).first():
        raise HTTPException(status_code=409, detail="Student profile already exists; use PUT to update it")
    profile = StudentProfile(user_id=user.id, **payload.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.put("/me", response_model=StudentProfileRead)
def update_profile(
    payload: StudentProfileWrite, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter_by(user_id=user.id).first()
    if profile is None:
        profile = StudentProfile(user_id=user.id, **payload.model_dump())
        db.add(profile)
    else:
        for field, value in payload.model_dump().items():
            setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.delete("/me", status_code=status.HTTP_204_NO_CONTENT)
def delete_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter_by(user_id=user.id).first()
    if profile is None:
        raise HTTPException(status_code=404, detail="Student profile not found")
    db.delete(profile)
    db.commit()
