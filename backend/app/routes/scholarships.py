from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.auth import require_admin
from app.database import get_db
from app.models import Application, Scholarship, User
from app.schemas import ScholarshipCreate, ScholarshipRead

router = APIRouter(prefix="/admin/scholarships", tags=["admin scholarships"])


def _values(payload: ScholarshipCreate) -> dict:
    values = payload.model_dump()
    if values["apply_url"] is not None:
        values["apply_url"] = str(values["apply_url"])
    return values


@router.post("", response_model=ScholarshipRead, status_code=status.HTTP_201_CREATED)
def create_scholarship(
    payload: ScholarshipCreate, _: User = Depends(require_admin), db: Session = Depends(get_db)
):
    scholarship = Scholarship(**_values(payload))
    db.add(scholarship)
    db.commit()
    db.refresh(scholarship)
    return scholarship


@router.put("/{scholarship_id}", response_model=ScholarshipRead)
def update_scholarship(
    scholarship_id: int,
    payload: ScholarshipCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    scholarship = db.get(Scholarship, scholarship_id)
    if scholarship is None:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    for field, value in _values(payload).items():
        setattr(scholarship, field, value)
    db.commit()
    db.refresh(scholarship)
    return scholarship


@router.delete("/{scholarship_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scholarship(
    scholarship_id: int, _: User = Depends(require_admin), db: Session = Depends(get_db)
):
    scholarship = db.get(Scholarship, scholarship_id)
    if scholarship is None:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    if db.query(Application).filter_by(scholarship_id=scholarship_id).first():
        raise HTTPException(
            status_code=409,
            detail="Scholarship is tracked by students and cannot be deleted",
        )
    db.delete(scholarship)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
