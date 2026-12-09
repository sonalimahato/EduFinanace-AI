from datetime import date
from typing import Any

from app.models import Scholarship, StudentProfile

CRITERIA_WEIGHTS = {
    "state": 20,
    "category": 20,
    "income": 20,
    "marks": 15,
    "education_level": 15,
    "field_of_study": 10,
}


def _contains(value: str | None, allowed: list[str]) -> bool:
    if not allowed:
        return True
    normalized = (value or "").strip().casefold()
    return bool(value) and any(
        option.strip().casefold() in {"any", "all", "india", "all states"}
        or option.strip().casefold() == normalized
        for option in allowed
    )


def _criterion(
    actual: Any,
    allowed: list[str] | None = None,
    limit: float | None = None,
    lower_bound: bool = False,
) -> tuple[bool, str]:
    if allowed is not None:
        if not allowed:
            return True, "unrestricted"
        if actual is None or actual == "":
            return False, "unknown"
        passed = _contains(str(actual), allowed)
        return passed, "match" if passed else "mismatch"
    if limit is None:
        return True, "unrestricted"
    if actual is None:
        return False, "unknown"
    passes = actual >= limit if lower_bound else actual <= limit
    return passes, "match" if passes else "mismatch"


def score_scholarship(
    scholarship: Scholarship, profile: StudentProfile | None, today: date | None = None
) -> dict[str, Any]:
    today = today or date.today()
    profile_values = {
        "state": profile.state if profile else None,
        "category": profile.category if profile else None,
        "income": profile.family_income_annual if profile else None,
        "marks": profile.marks_percentage if profile else None,
        "education_level": profile.education_level if profile else None,
        "field_of_study": profile.field_of_study if profile else None,
    }
    checks = {
        "state": _criterion(profile_values["state"], allowed=scholarship.allowed_states),
        "category": _criterion(profile_values["category"], allowed=scholarship.allowed_categories),
        "income": _criterion(profile_values["income"], limit=scholarship.max_family_income),
        "marks": _criterion(profile_values["marks"], limit=scholarship.min_marks, lower_bound=True),
        "education_level": _criterion(
            profile_values["education_level"], allowed=scholarship.education_levels
        ),
        "field_of_study": _criterion(
            profile_values["field_of_study"], allowed=scholarship.fields_of_study
        ),
    }
    breakdown = {}
    missing = []
    failed = []
    score = 0
    for criterion, (passed, state) in checks.items():
        weight = CRITERIA_WEIGHTS[criterion]
        if passed:
            score += weight
        elif state == "unknown":
            score += weight // 2
            missing.append(f"Provide your {criterion.replace('_', ' ')}")
        else:
            failed.append(criterion.replace("_", " "))
            if criterion == "income":
                missing.append(f"Family income must be at most INR {scholarship.max_family_income:,.0f}")
            elif criterion == "marks":
                missing.append(f"Marks must be at least {scholarship.min_marks:g}%")
            elif criterion in {"state", "category", "education_level", "field_of_study"}:
                options = getattr(scholarship, {
                    "state": "allowed_states",
                    "category": "allowed_categories",
                    "education_level": "education_levels",
                    "field_of_study": "fields_of_study",
                }[criterion])
                missing.append(f"Eligible {criterion.replace('_', ' ')}: {', '.join(options)}")
        breakdown[criterion] = {
            "weight": weight,
            "status": state,
            "points": weight if passed else (weight // 2 if state == "unknown" else 0),
        }

    is_eligible = not failed and not missing
    gap_count = sum(state in {"unknown", "mismatch"} for _, state in checks.values())
    almost_eligible = not is_eligible and gap_count <= 2 and score >= 55
    days_left = (scholarship.deadline - today).days if scholarship.deadline else None
    if days_left is not None and days_left < 0:
        urgency = 0
    elif days_left is None:
        urgency = 1
    else:
        urgency = max(0, 10 - min(days_left, 10))
    result = {
        "scholarship_id": scholarship.id,
        "title": scholarship.title,
        "provider": scholarship.provider,
        "description": scholarship.description,
        "amount": scholarship.amount,
        "min_marks": scholarship.min_marks,
        "max_family_income": scholarship.max_family_income,
        "allowed_categories": scholarship.allowed_categories,
        "allowed_states": scholarship.allowed_states,
        "education_levels": scholarship.education_levels,
        "fields_of_study": scholarship.fields_of_study,
        "deadline": scholarship.deadline.isoformat() if scholarship.deadline else None,
        "apply_url": scholarship.apply_url,
        "required_documents": scholarship.required_documents,
        "match_score": score,
        "criteria_breakdown": breakdown,
        "eligible": is_eligible,
        "almost_eligible": almost_eligible,
        "missing_or_failed": missing,
        "days_left": days_left,
        "urgency": "urgent" if days_left is not None and 0 <= days_left <= 7 else ("upcoming" if days_left is not None and days_left > 7 else "no deadline"),
        "_urgency_rank": urgency,
    }
    return result


def match_scholarships(
    scholarships: list[Scholarship], profile: StudentProfile | None, today: date | None = None
) -> list[dict[str, Any]]:
    today = today or date.today()
    results = []
    for scholarship in scholarships:
        if scholarship.deadline is not None and scholarship.deadline < today:
            continue
        result = score_scholarship(scholarship, profile, today)
        if result["eligible"] or result["almost_eligible"]:
            results.append(result)
    results.sort(
        key=lambda result: (
            result["match_score"] + result["_urgency_rank"],
            result["match_score"],
            result["_urgency_rank"],
        ),
        reverse=True,
    )
    return results
