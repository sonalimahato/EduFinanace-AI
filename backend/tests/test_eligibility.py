from datetime import date, timedelta

from app.models import Scholarship, StudentProfile


def test_single_scholarship_eligibility_returns_localized_plain_language(client):
    registration = client.post(
        "/auth/register",
        json={"email": "eligibility@example.com", "password": "secure-pass-123"},
    )
    headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
    with client.app.state.test_session_factory() as db:
        db.add(
            Scholarship(
                title="Bihar Merit Award",
                provider="Sample Provider",
                description="Sample scholarship",
                amount=25000,
                min_marks=70,
                max_family_income=400000,
                allowed_categories=["OBC"],
                allowed_states=["Bihar"],
                education_levels=["Undergraduate"],
                fields_of_study=["Engineering"],
                deadline=date.today() + timedelta(days=30),
                apply_url="https://example.org/apply",
                required_documents=["Income certificate"],
            )
        )
        db.add(
            StudentProfile(
                user_id=1,
                state="Bihar",
                category="OBC",
                education_level="Undergraduate",
                field_of_study="Engineering",
                marks_percentage=80,
                family_income_annual=250000,
                skills=[],
            )
        )
        db.commit()
        scholarship_id = db.query(Scholarship).filter_by(title="Bihar Merit Award").one().id

    english = client.get(f"/scholarships/{scholarship_id}/eligibility", headers=headers)
    hindi = client.get(
        f"/scholarships/{scholarship_id}/eligibility?language=hi", headers=headers
    )
    assert english.status_code == 200
    assert english.json()["eligible"] is True
    assert "matches" in english.json()["summary"]
    assert hindi.status_code == 200
    assert "मेल" in hindi.json()["summary"]
    assert "आधिकारिक" in hindi.json()["disclaimer"]


def test_essay_review_rejects_too_short_drafts(client):
    registration = client.post(
        "/auth/register",
        json={"email": "essay@example.com", "password": "secure-pass-123"},
    )
    headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
    response = client.post(
        "/essay/review",
        headers=headers,
        json={"draft": "too short"},
    )
    assert response.status_code == 422
