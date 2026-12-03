from datetime import date
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.engagement import Favourite
from app.models.pg import PGFacility, PGImage, PGListing
from app.models.user import OwnerProfile, User, UserProfile
from app.schemas.pg import PGFacilitySchema
from app.services.quote_service import get_today_quote
from app.services.trust_score import calculate_trust_score

DEMO_USER_EMAIL = "user.demo@pgfinder.in"
DEMO_USER_PASSWORD = "DemoUser123!"
DEMO_OWNER_EMAIL = "owner.demo@pgfinder.in"
DEMO_OWNER_PASSWORD = "DemoOwner123!"


def seed_database(db: Session) -> None:
    """Idempotent seed for demo accounts, sample PGs, and today's quote."""
    get_today_quote(db)

    demo_user = db.query(User).filter(User.email == DEMO_USER_EMAIL).first()
    if demo_user is None:
        demo_user = User(
            email=DEMO_USER_EMAIL,
            password_hash=hash_password(DEMO_USER_PASSWORD),
            role="user",
        )
        db.add(demo_user)
        db.flush()
        db.add(
            UserProfile(
                user_id=demo_user.id,
                full_name="Aarav Krishnan",
                dob=date(2002, 5, 14),
                address="14, Anna Salai, Guindy, Chennai - 600032",
                phone="9876543210",
                gender="Male",
                occupation="student",
                college_name="Anna University",
                course_degree="B.E. Computer Science",
                year_of_study="3rd Year",
            )
        )

    demo_owner = db.query(User).filter(User.email == DEMO_OWNER_EMAIL).first()
    if demo_owner is None:
        demo_owner = User(
            email=DEMO_OWNER_EMAIL,
            password_hash=hash_password(DEMO_OWNER_PASSWORD),
            role="owner",
        )
        db.add(demo_owner)
        db.flush()
        db.add(
            OwnerProfile(
                user_id=demo_owner.id,
                full_name="Karthik Sundaram",
                email=DEMO_OWNER_EMAIL,
                phone="9840123456",
            )
        )

    db.flush()

    if db.query(PGListing).count() == 0:
        sample_pgs = [
            {
                "name": "Sri Sai Residency PG",
                "contact_phone": "9840123456",
                "contact_email": DEMO_OWNER_EMAIL,
                "address": "24, GST Road, Near Pallavaram Bus Stand, Pallavaram, Chennai - 600043",
                "city": "Chennai",
                "locality": "Pallavaram",
                "latitude": 12.9675,
                "longitude": 80.1491,
                "rent_min": 8000,
                "rent_max": 10500,
                "gender_category": "boys",
                "room_type": "both",
                "food_available": True,
                "sharing_options": [2, 3, 4],
                "description": "Clean, well-ventilated boys PG near Pallavaram railway station with homely South & North Indian meals.",
                "facilities": PGFacilitySchema(
                    washing_machine=True,
                    wifi=True,
                    parking=True,
                    power_backup=True,
                    cctv=True,
                    housekeeping=True,
                    other_facilities=["RO Drinking Water", "Biometric Entry"],
                ),
                "images": [
                    "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=900",
                    "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=900",
                    "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=900",
                ],
            },
            {
                "name": "Emerald Haven Ladies PG",
                "contact_phone": "9840123457",
                "contact_email": DEMO_OWNER_EMAIL,
                "address": "18, 100 Feet Bypass Road, Velachery, Chennai - 600042",
                "city": "Chennai",
                "locality": "Velachery",
                "latitude": 12.9815,
                "longitude": 80.2180,
                "rent_min": 9500,
                "rent_max": 14000,
                "gender_category": "girls",
                "room_type": "ac",
                "food_available": True,
                "sharing_options": [1, 2, 3],
                "description": "Premium ladies hostel with 24/7 security, high-speed fiber WiFi, and attached bathrooms.",
                "facilities": PGFacilitySchema(
                    washing_machine=True,
                    wifi=True,
                    parking=False,
                    power_backup=True,
                    cctv=True,
                    housekeeping=True,
                    other_facilities=["24/7 Warden", "Study Lounge"],
                ),
                "images": [
                    "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900",
                    "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=900",
                    "https://images.unsplash.com/photo-1540518614846-7eded433c457?w=900",
                ],
            },
            {
                "name": "UrbanNest Co-Living",
                "contact_phone": "9840123458",
                "contact_email": DEMO_OWNER_EMAIL,
                "address": "42, OMR Main Road, Thoraipakkam, Chennai - 600097",
                "city": "Chennai",
                "locality": "Thoraipakkam",
                "latitude": 12.9386,
                "longitude": 80.2337,
                "rent_min": 11000,
                "rent_max": 16500,
                "gender_category": "unisex",
                "room_type": "ac",
                "food_available": False,
                "sharing_options": [1, 2],
                "description": "Modern co-living spaces on OMR IT Corridor with coworking lounge and gym access.",
                "facilities": PGFacilitySchema(
                    washing_machine=True,
                    wifi=True,
                    parking=True,
                    power_backup=True,
                    cctv=True,
                    housekeeping=True,
                    other_facilities=["Gym", "Coworking Space"],
                ),
                "images": [
                    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900",
                    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900",
                    "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=900",
                ],
            },
            {
                "name": "GreenView Student Hostel",
                "contact_phone": "9840123459",
                "contact_email": DEMO_OWNER_EMAIL,
                "address": "7, Gandhi Nagar, Adyar, Chennai - 600020",
                "city": "Chennai",
                "locality": "Adyar",
                "latitude": 13.0012,
                "longitude": 80.2565,
                "rent_min": 6500,
                "rent_max": 8500,
                "gender_category": "boys",
                "room_type": "non_ac",
                "food_available": True,
                "sharing_options": [3, 4],
                "description": "Budget-friendly student PG within walking distance of IIT Madras and Anna University.",
                "facilities": PGFacilitySchema(
                    washing_machine=False,
                    wifi=True,
                    parking=True,
                    power_backup=False,
                    cctv=True,
                    housekeeping=True,
                    other_facilities=["Cycle Stand"],
                ),
                "images": [
                    "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=900",
                    "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=900",
                ],
            },
        ]

        created_ids = []
        for item in sample_pgs:
            fac: PGFacilitySchema = item["facilities"]
            imgs: list[str] = item["images"]
            trust = calculate_trust_score(
                contact_phone=item["contact_phone"],
                contact_email=item["contact_email"],
                address=item["address"],
                city=item["city"],
                locality=item["locality"],
                image_count=len(imgs),
                rent_min=item["rent_min"],
                rent_max=item["rent_max"],
                room_type=item["room_type"],
                sharing_options=item["sharing_options"],
                facilities=fac,
                latitude=item["latitude"],
                longitude=item["longitude"],
            )
            pg = PGListing(
                owner_id=demo_owner.id,
                name=item["name"],
                contact_phone=item["contact_phone"],
                contact_email=item["contact_email"],
                address=item["address"],
                city=item["city"],
                locality=item["locality"],
                latitude=item["latitude"],
                longitude=item["longitude"],
                rent_min=item["rent_min"],
                rent_max=item["rent_max"],
                gender_category=item["gender_category"],
                room_type=item["room_type"],
                food_available=item["food_available"],
                sharing_options=item["sharing_options"],
                description=item["description"],
                trust_score=trust.score,
            )
            db.add(pg)
            db.flush()
            created_ids.append(pg.id)
            db.add(PGFacility(pg_id=pg.id, **fac.model_dump()))
            for idx, url in enumerate(imgs):
                db.add(PGImage(pg_id=pg.id, image_url=url, display_order=idx))

        if created_ids:
            db.add(Favourite(user_id=demo_user.id, pg_id=created_ids[0]))

    db.commit()
