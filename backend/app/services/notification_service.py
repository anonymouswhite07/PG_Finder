import json
import logging
from typing import Optional

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.notification import NotificationLog
from app.models.pg import PGListing

logger = logging.getLogger(__name__)
settings = get_settings()

_firebase_initialized = False


def _ensure_firebase_init() -> bool:
    global _firebase_initialized
    if _firebase_initialized:
        return True
    try:
        import firebase_admin
        from firebase_admin import credentials

        if firebase_admin._apps:
            _firebase_initialized = True
            return True

        if settings.FIREBASE_CREDENTIALS_JSON:
            cred = credentials.Certificate(json.loads(settings.FIREBASE_CREDENTIALS_JSON))
            firebase_admin.initialize_app(cred)
            _firebase_initialized = True
            return True
        if settings.FIREBASE_CREDENTIALS_PATH:
            cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS_PATH)
            firebase_admin.initialize_app(cred)
            _firebase_initialized = True
            return True
    except Exception as exc:
        logger.warning("Firebase initialization skipped: %s", exc)
    return False


def send_new_pg_notification(db: Session, pg: PGListing) -> NotificationLog:
    """
    Called ONLY after a PG listing has been successfully committed to PostgreSQL.
    Sends an FCM topic message to `all_users` and records a NotificationLog.
    """
    title = f"New PG added: {pg.name}"
    body = (
        f"New PG added: {pg.name} in {pg.locality or pg.city} "
        f"- Rs. {pg.rent_min:,} to Rs. {pg.rent_max:,}"
    )
    topic = "all_users"
    status_str = "simulated"

    if _ensure_firebase_init():
        try:
            from firebase_admin import messaging

            message = messaging.Message(
                notification=messaging.Notification(title=title, body=body),
                data={"pg_id": str(pg.id), "type": "new_pg"},
                topic=topic,
            )
            messaging.send(message)
            status_str = "sent"
        except Exception as exc:
            logger.error("FCM send failed: %s", exc)
            status_str = "failed"

    log = NotificationLog(
        pg_id=pg.id,
        title=title,
        body=body,
        topic=topic,
        status=status_str,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def subscribe_token_to_topic(token: str, topic: str = "all_users") -> Optional[bool]:
    if not _ensure_firebase_init():
        return None
    try:
        from firebase_admin import messaging

        messaging.subscribe_to_topic([token], topic)
        return True
    except Exception as exc:
        logger.warning("FCM topic subscribe failed: %s", exc)
        return False
