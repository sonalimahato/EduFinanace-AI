from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl, field_validator

Role = Literal["student", "admin"]
Category = Literal["General", "OBC", "SC", "ST", "EWS"]
ApplicationStatus = Literal["Saved", "In Progress", "Applied", "Awarded", "Rejected"]


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)

    @field_validator("password")
    @classmethod
    def bcrypt_password_fits(cls, password: str) -> str:
        if len(password.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes")
        return password


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)

    @field_validator("password")
    @classmethod
    def bcrypt_password_fits(cls, password: str) -> str:
        if len(password.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 UTF-8 bytes")
        return password


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead


class StudentProfileBase(BaseModel):
    age: int | None = Field(default=None, ge=10, le=100)
    state: str | None = Field(default=None, max_length=100)
    district: str | None = Field(default=None, max_length=100)
    education_level: str | None = Field(default=None, max_length=100)
    field_of_study: str | None = Field(default=None, max_length=150)
    marks_percentage: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    family_income_annual: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    category: Category | None = None
    gender: str | None = Field(default=None, max_length=40)
    disability_status: bool = False
    skills: list[str] = Field(default_factory=list)


class StudentProfileWrite(StudentProfileBase):
    pass


class StudentProfileRead(StudentProfileBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int


class ScholarshipBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    provider: str = Field(min_length=1, max_length=255)
    description: str
    amount: float = Field(ge=0, allow_inf_nan=False)
    min_marks: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    max_family_income: float | None = Field(default=None, ge=0, allow_inf_nan=False)
    allowed_categories: list[Category] = Field(default_factory=list)
    allowed_states: list[str] = Field(default_factory=list)
    education_levels: list[str] = Field(default_factory=list)
    fields_of_study: list[str] = Field(default_factory=list)
    deadline: date | None = None
    apply_url: HttpUrl | None = None
    required_documents: list[str] = Field(default_factory=list)


class ScholarshipCreate(ScholarshipBase):
    pass


class ScholarshipRead(ScholarshipBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


class LoanRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    bank: str
    scheme_name: str
    interest_rate: float | None
    max_amount: float | None
    collateral_required: bool
    moratorium_months: int | None
    eligibility_notes: str
    apply_url: str | None


class ApplicationCreate(BaseModel):
    scholarship_id: int
    notes: str = ""


class ApplicationUpdate(BaseModel):
    status: ApplicationStatus | None = None
    notes: str | None = None


class ApplicationRead(BaseModel):
    id: int
    scholarship_id: int
    scholarship_title: str
    status: ApplicationStatus
    notes: str
    checked_documents: list[str]
    updated_at: datetime


class DocumentToggle(BaseModel):
    document: str = Field(min_length=1, max_length=255)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)
    language: Literal["en", "hi"] = "en"


class EssayRequest(BaseModel):
    draft: str = Field(min_length=80, max_length=20000)
    language: Literal["en", "hi"] = "en"


class EssayResponse(BaseModel):
    feedback: list[str]
    improved_version: str
