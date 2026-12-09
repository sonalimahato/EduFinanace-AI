from app.auth import hash_password, verify_password


def test_password_hash_round_trip():
    password = "secure-pass-123"
    assert verify_password(password, hash_password(password))
    assert not verify_password("wrong-password", hash_password(password))


def test_register_login_and_current_user(client):
    registration = client.post(
        "/auth/register",
        json={"email": "student@example.com", "password": "secure-pass-123"},
    )
    assert registration.status_code == 201
    token = registration.json()["access_token"]
    assert registration.json()["user"]["role"] == "student"

    login = client.post(
        "/auth/login",
        json={"email": "student@example.com", "password": "secure-pass-123"},
    )
    assert login.status_code == 200
    assert login.json()["access_token"]

    current_user = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert current_user.status_code == 200
    assert current_user.json()["email"] == "student@example.com"


def test_registration_cannot_create_admin(client):
    response = client.post(
        "/auth/register",
        json={"email": "admin@example.com", "password": "secure-pass-123", "role": "admin"},
    )
    assert response.status_code == 201
    assert response.json()["user"]["role"] == "student"
