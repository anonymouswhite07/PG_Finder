def _register_user(client, email: str, name: str, phone: str):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "role": "user",
            "email": email,
            "password": "Password123",
            "full_name": name,
            "dob": "2001-01-15",
            "address": "10 Anna Nagar, Chennai",
            "phone": phone,
            "gender": "Male",
            "occupation": "student",
            "college_name": "IIT Madras",
            "course_degree": "B.Tech",
            "year_of_study": "4th Year",
        },
    )
    assert res.status_code == 201
    return res.json()["access_token"]


def _register_owner(client, email: str):
    res = client.post(
        "/api/v1/auth/register",
        json={
            "role": "owner",
            "email": email,
            "password": "OwnerPass123",
            "full_name": "Owner One",
            "pg_name": "Alpha Residency",
            "pg_contact": "9840999888",
            "address": "12 Velachery Main Road, Chennai",
            "city": "Chennai",
            "locality": "Velachery",
            "latitude": 12.9815,
            "longitude": 80.2180,
            "rent_min": 8500,
            "rent_max": 12000,
            "gender_category": "unisex",
            "sharing_options": [1, 2],
            "room_type": "ac",
            "food_available": True,
            "wifi": True,
        },
    )
    assert res.status_code == 201
    return res.json()["access_token"]


def test_pg_filters_favourites_compare_and_owner_privacy(client):
    owner_token = _register_owner(client, "owner_privacy@example.com")
    user1_token = _register_user(client, "user_secret1@example.com", "Secret User One", "9876500001")
    user2_token = _register_user(client, "user_secret2@example.com", "Secret User Two", "9876500002")

    # Owner creates a second PG
    pg2_res = client.post(
        "/api/v1/pg",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "name": "Beta Girls Hostel",
            "contact_phone": "9840999889",
            "contact_email": "owner_privacy@example.com",
            "address": "55 Adyar Bridge Road, Adyar, Chennai",
            "city": "Chennai",
            "locality": "Adyar",
            "latitude": 13.0012,
            "longitude": 80.2565,
            "rent_min": 7000,
            "rent_max": 9000,
            "gender_category": "girls",
            "room_type": "non_ac",
            "food_available": False,
            "sharing_options": [3, 4],
            "facilities": {"wifi": True, "washing_machine": True},
        },
    )
    assert pg2_res.status_code == 201
    pg2_id = pg2_res.json()["id"]

    # List & filter
    girls_list = client.get("/api/v1/pg?gender=girls&room_type=non_ac").json()
    assert girls_list["total"] == 1
    assert girls_list["items"][0]["id"] == pg2_id

    all_pgs = client.get("/api/v1/pg").json()["items"]
    pg1_id = [p["id"] for p in all_pgs if p["name"] == "Alpha Residency"][0]

    # Both users favourite Alpha Residency
    assert client.post(
        f"/api/v1/favourites/{pg1_id}", headers={"Authorization": f"Bearer {user1_token}"}
    ).status_code == 201
    assert client.post(
        f"/api/v1/favourites/{pg1_id}", headers={"Authorization": f"Bearer {user2_token}"}
    ).status_code == 201

    # User compares 2 PGs
    comp_res = client.post(
        "/api/v1/comparison",
        headers={"Authorization": f"Bearer {user1_token}"},
        json={"pg_ids": [pg1_id, pg2_id]},
    )
    assert comp_res.status_code == 200
    assert len(comp_res.json()["items"]) == 2

    # CRITICAL PRIVACY TEST: Owner checks favourites count
    fav_count_res = client.get(
        "/api/v1/owner/favourites/count",
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert fav_count_res.status_code == 200
    body_text = fav_count_res.text
    fav_data = fav_count_res.json()
    assert fav_data["total_favourites"] == 2

    # Ensure zero PII is exposed anywhere in owner responses
    assert "Secret User One" not in body_text
    assert "Secret User Two" not in body_text
    assert "user_secret1@example.com" not in body_text
    assert "9876500001" not in body_text

    # User cannot access owner endpoints (RBAC)
    assert (
        client.get("/api/v1/owner/favourites/count", headers={"Authorization": f"Bearer {user1_token}"}).status_code
        == 403
    )
    # Owner cannot access user-only favourites list
    assert (
        client.get("/api/v1/favourites", headers={"Authorization": f"Bearer {owner_token}"}).status_code
        == 403
    )
