def test_user_student_registration_and_login(client):
    payload = {
        "role": "user",
        "email": "student1@example.com",
        "password": "Password123",
        "full_name": "Priya Sharma",
        "dob": "2003-04-12",
        "address": "12 Gandhi Road, Chennai",
        "phone": "9876543211",
        "gender": "Female",
        "occupation": "student",
        "college_name": "SRM University",
        "course_degree": "B.Tech IT",
        "year_of_study": "2nd Year",
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["role"] == "user"
    assert "access_token" in data
    assert "refresh_token" in data

    # Duplicate email protection
    dup = client.post("/api/v1/auth/register", json=payload)
    assert dup.status_code == 409

    # Login with wrong role should fail with 403
    wrong_role = client.post(
        "/api/v1/auth/login",
        json={"email": "student1@example.com", "password": "Password123", "role": "owner"},
    )
    assert wrong_role.status_code == 403

    # Login with right role succeeds
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "student1@example.com", "password": "Password123", "role": "user"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    me_res = client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["college_name"] == "SRM University"

    # Refresh token flow
    refresh_tok = login_res.json()["refresh_token"]
    ref_res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_tok})
    assert ref_res.status_code == 200
    assert "access_token" in ref_res.json()

    # Logout revokes refresh token
    logout_res = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
        json={"refresh_token": refresh_tok},
    )
    assert logout_res.status_code == 200
    revoked_res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh_tok})
    assert revoked_res.status_code == 401


def test_user_employee_validation_and_phone_check(client):
    # Missing company_name for employee -> 422
    bad_emp = {
        "role": "user",
        "email": "emp1@example.com",
        "password": "Password123",
        "full_name": "Ravi Kumar",
        "dob": "1998-08-20",
        "address": "45 OMR Road, Chennai",
        "phone": "9876543212",
        "gender": "Male",
        "occupation": "employee",
        "years_of_experience": 3,
    }
    res = client.post("/api/v1/auth/register", json=bad_emp)
    assert res.status_code == 422

    # Invalid Indian phone (starts with 1) -> 422
    bad_emp["company_name"] = "TCS"
    bad_emp["phone"] = "1234567890"
    res2 = client.post("/api/v1/auth/register", json=bad_emp)
    assert res2.status_code == 422

    # Valid employee
    bad_emp["phone"] = "9876543212"
    res3 = client.post("/api/v1/auth/register", json=bad_emp)
    assert res3.status_code == 201


def test_owner_registration_creates_pg_and_notification(client):
    payload = {
        "role": "owner",
        "email": "owner1@example.com",
        "password": "OwnerPass123",
        "full_name": "Suresh Babu",
        "pg_name": "Sri Sai PG",
        "pg_contact": "9840123450",
        "address": "10 Main Street, Pallavaram",
        "city": "Chennai",
        "locality": "Pallavaram",
        "latitude": 12.9675,
        "longitude": 80.1491,
        "rent_min": 8000,
        "rent_max": 10000,
        "gender_category": "boys",
        "sharing_options": [2, 3, 4],
        "room_type": "both",
        "food_available": True,
        "washing_machine": True,
        "wifi": True,
        "parking": True,
    }
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]

    dash = client.get("/api/v1/owner/dashboard", headers={"Authorization": f"Bearer {token}"})
    assert dash.status_code == 200
    assert len(dash.json()["listings"]) == 1
    assert dash.json()["listings"][0]["name"] == "Sri Sai PG"

    # Notification log was created
    logs = client.get("/api/v1/notifications", headers={"Authorization": f"Bearer {token}"})
    assert logs.status_code == 200
    assert any("Sri Sai PG" in log["title"] for log in logs.json())
