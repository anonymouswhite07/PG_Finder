from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.notification import NotificationLog, NotificationToken
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.notification import NotificationLogResponse, RegisterDeviceRequest
from app.services.notification_service import subscribe_token_to_topic

router = APIRouter(prefix="/notifications", tags=["Notifications"])


@router.post("/register-device", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def register_device(
    payload: RegisterDeviceRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(NotificationToken)
        .filter(NotificationToken.token == payload.token)
        .first()
    )
    if existing is None:
        existing = NotificationToken(
            user_id=current_user.id,
            token=payload.token,
            platform=payload.platform,
            subscribed_all_users=payload.subscribe_all_users,
        )
        db.add(existing)
    else:
        existing.user_id = current_user.id
        existing.platform = payload.platform
        existing.subscribed_all_users = payload.subscribe_all_users

    db.commit()

    if payload.subscribe_all_users:
        subscribe_token_to_topic(payload.token, "all_users")

    return MessageResponse(message="Device registered for notifications.")


@router.get("", response_model=List[NotificationLogResponse])
def list_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    logs = (
        db.query(NotificationLog)
        .order_by(NotificationLog.created_at.desc())
        .limit(30)
        .all()
    )
    return [NotificationLogResponse.model_validate(log) for log in logs]
