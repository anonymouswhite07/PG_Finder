from app.schemas.pg import PGFacilitySchema
from app.services.trust_score import calculate_trust_score


def test_daily_quote_endpoint(client):
    res = client.get("/api/v1/quotes/today")
    assert res.status_code == 200
    data = res.json()
    assert data["timezone"] == "Asia/Kolkata"
    assert len(data["text"]) > 5
    assert len(data["author"]) > 1


def test_trust_score_completeness_and_disclaimer():
    full = calculate_trust_score(
        contact_phone="9876543210",
        contact_email="pg@example.com",
        address="24 GST Road, Near Bus Stand",
        city="Chennai",
        locality="Pallavaram",
        image_count=3,
        rent_min=8000,
        rent_max=10000,
        room_type="ac",
        sharing_options=[1, 2],
        facilities=PGFacilitySchema(wifi=True, washing_machine=True),
        latitude=12.96,
        longitude=80.14,
    )
    assert full.score == 100
    assert full.missing_items == []
    assert "does not constitute legal or physical verification" in full.disclaimer

    incomplete = calculate_trust_score(
        contact_phone="9876543210",
        contact_email=None,
        address="Short",
        city="Chennai",
        locality="",
        image_count=0,
        rent_min=8000,
        rent_max=10000,
        room_type="ac",
        sharing_options=[2],
        facilities=PGFacilitySchema(),
        latitude=None,
        longitude=None,
    )
    assert incomplete.score < 50
    assert len(incomplete.missing_items) >= 4
