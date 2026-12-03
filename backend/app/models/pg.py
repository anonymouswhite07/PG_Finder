from datetime import datetime, timezone
import uuid

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Index, Integer, JSON, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class PGListing(Base):
    __tablename__ = "pg_listings"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    contact_phone: Mapped[str] = mapped_column(String(15), nullable=False)
    contact_email: Mapped[str] = mapped_column(String(255), nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    locality: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    rent_min: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    rent_max: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    gender_category: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # boys | girls | unisex
    room_type: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # ac | non_ac | both
    food_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    sharing_options: Mapped[list[int]] = mapped_column(JSON, nullable=False, default=list)  # e.g. [1, 2, 3, 4]
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    trust_score: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    owner: Mapped["User"] = relationship(back_populates="pg_listings")
    images: Mapped[list["PGImage"]] = relationship(
        back_populates="pg_listing",
        cascade="all, delete-orphan",
        order_by="PGImage.display_order",
    )
    facilities: Mapped["PGFacility | None"] = relationship(
        back_populates="pg_listing", uselist=False, cascade="all, delete-orphan"
    )
    favourites: Mapped[list["Favourite"]] = relationship(
        back_populates="pg_listing", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_pg_listings_city_locality", "city", "locality"),
        Index("ix_pg_listings_rent_range", "rent_min", "rent_max"),
    )


class PGImage(Base):
    __tablename__ = "pg_images"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pg_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("pg_listings.id", ondelete="CASCADE"), index=True, nullable=False
    )
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    pg_listing: Mapped["PGListing"] = relationship(back_populates="images")


class PGFacility(Base):
    __tablename__ = "pg_facilities"

    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pg_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), ForeignKey("pg_listings.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    washing_machine: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    wifi: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    parking: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    power_backup: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    cctv: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    housekeeping: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    other_facilities: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)

    pg_listing: Mapped["PGListing"] = relationship(back_populates="facilities")
