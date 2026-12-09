from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session, joinedload

from app.auth import get_current_user
from app.database import get_db
from app.models import Application, Scholarship, User
from app.schemas import ApplicationCreate, ApplicationRead, ApplicationUpdate, DocumentToggle

router = APIRouter(prefix="/applications", tags=["application tracker"])


def _read(application: Application) -> ApplicationRead:
    return ApplicationRead(
        id=application.id,
        scholarship_id=application.scholarship_id,
        scholarship_title=application.scholarship.title,
        status=application.status,
        notes=application.notes,
        checked_documents=application.checked_documents,
        updated_at=application.updated_at,
    )


@router.get("", response_model=list[ApplicationRead])
def list_applications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    applications = (
        db.query(Application)
        .options(joinedload(Application.scholarship))
        .filter_by(user_id=user.id)
        .order_by(Application.updated_at.desc())
        .all()
    )
    return [_read(application) for application in applications]


@router.post("", response_model=ApplicationRead, status_code=status.HTTP_201_CREATED)
def add_application(
    payload: ApplicationCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    scholarship = db.get(Scholarship, payload.scholarship_id)
    if scholarship is None:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    existing = db.query(Application).filter_by(user_id=user.id, scholarship_id=scholarship.id).first()
    if existing:
        raise HTTPException(status_code=409, detail="This scholarship is already in your tracker")
    application = Application(
        user_id=user.id, scholarship_id=scholarship.id, notes=payload.notes, status="Saved"
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return _read(application)


@router.patch("/{application_id}", response_model=ApplicationRead)
def update_application(
    application_id: int,
    payload: ApplicationUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = (
        db.query(Application)
        .options(joinedload(Application.scholarship))
        .filter_by(id=application_id, user_id=user.id)
        .first()
    )
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(application, field, value)
    db.commit()
    db.refresh(application)
    return _read(application)


@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    application = db.query(Application).filter_by(id=application_id, user_id=user.id).first()
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(application)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{application_id}/documents/toggle", response_model=ApplicationRead)
def toggle_document(
    application_id: int,
    payload: DocumentToggle,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = (
        db.query(Application)
        .options(joinedload(Application.scholarship))
        .filter_by(id=application_id, user_id=user.id)
        .first()
    )
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    if payload.document not in application.scholarship.required_documents:
        raise HTTPException(status_code=400, detail="Document is not on this scholarship's checklist")
    checked = list(application.checked_documents or [])
    if payload.document in checked:
        checked.remove(payload.document)
    else:
        checked.append(payload.document)
    application.checked_documents = checked
    db.commit()
    db.refresh(application)
    return _read(application)
