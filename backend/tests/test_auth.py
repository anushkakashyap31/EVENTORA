def test_register_and_login_user(client):
    res = client.post(
        "/api/auth/register",
        json={
            "name": "Riya Sharma",
            "email": "riya@example.com",
            "password": "Password123",
            "role": "user",
        },
    )
    assert res.status_code == 201
    data = res.json()
    assert data["email"] == "riya@example.com"
    assert data["role"] == "user"
    assert "id" in data

    login_res = client.post(
        "/api/auth/login",
        json={"email": "riya@example.com", "password": "Password123"},
    )
    assert login_res.status_code == 200
    token_data = login_res.json()
    assert "access_token" in token_data
    assert token_data["user"]["email"] == "riya@example.com"


def test_duplicate_email_registration_rejected(client, regular_user):
    res = client.post(
        "/api/auth/register",
        json={
            "name": "Duplicate",
            "email": regular_user.email,
            "password": "Password123",
        },
    )
    assert res.status_code == 409


def test_login_with_wrong_password_rejected(client, regular_user):
    res = client.post(
        "/api/auth/login",
        json={"email": regular_user.email, "password": "WrongPassword"},
    )
    assert res.status_code == 401