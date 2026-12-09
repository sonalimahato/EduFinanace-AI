from datetime import date, timedelta

from app.models import Scholarship, StudentProfile
from app.services.matcher import match_scholarships, score_scholarship


def make_scholarship(**overrides):
    values = {
        "id": 1,
        "title": "Merit Scholarship",
        "provider": "Sample Foundation",
        "description": "Sample test scholarship",
        "amount": 50000,
        "min_marks": 70,
        "max_family_income": 500000,
        "allowed_categories": ["General", "OBC", "SC", "ST", "EWS"],
        "allowed_states": ["Bihar"],
        "education_levels": ["Undergraduate"],
        "fields_of_study": ["Engineering"],
        "deadline": date.today() + timedelta(days=5),
        "apply_url": "https://example.org/apply",
        "required_documents": ["Income certificate"],
    }
    values.update(overrides)
    return Scholarship(**values)


def make_profile(**overrides):
    values = {
        "state": "Bihar",
        "category": "OBC",
        "family_income_annual": 300000,
        "marks_percentage": 85,
        "education_level": "Undergraduate",
        "field_of_study": "Engineering",
    }
    values.update(overrides)
    return StudentProfile(**values)


def test_matching_score_breakdown_and_deadline_urgency():
    scholarship = make_scholarship()
    result = score_scholarship(scholarship, make_profile())
    assert result["match_score"] == 100
    assert result["eligible"] is True
    assert result["criteria_breakdown"]["state"]["points"] == 20
    assert result["days_left"] == 5
    assert result["urgency"] == "urgent"


def test_almost_eligible_surfaces_failed_criterion():
    scholarship = make_scholarship()
    results = match_scholarships(
        [scholarship],
        make_profile(family_income_annual=700000),
    )
    assert len(results) == 1
    assert results[0]["eligible"] is False
    assert results[0]["almost_eligible"] is True
    assert any("income" in item.lower() for item in results[0]["missing_or_failed"])
