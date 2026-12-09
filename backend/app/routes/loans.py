from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Loan, User
from app.schemas import LoanRead

router = APIRouter(prefix="/loans", tags=["education loans"])


@router.get("", response_model=list[LoanRead])
def list_loans(_: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Loan).order_by(Loan.bank.asc(), Loan.scheme_name.asc()).all()
