from datetime import datetime, timezone
from typing import Optional

from sqlalchemy.orm import Session

from app.exceptions import ConflictError, NotFoundError
from app.models import Event
from app.schemas import EventCreate, EventUpdate


def _normalize_dt(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def create_event(db: Session, payload: EventCreate) -> Event:
    code = payload.event_code.strip()
    existing = db.query(Event).filter(Event.event_code == code).first()
    if existing:
        raise ConflictError(f"Event with code '{code}' already exists")

    event = Event(
        event_code=code,
        name=payload.name.strip(),
        venue=payload.venue.strip(),
        category=payload.category.strip(),
        event_datetime=_normalize_dt(payload.event_datetime),
        ticket_price=payload.ticket_price,
        seats_available=payload.seats_available,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def list_upcoming_events(db: Session, now: Optional[datetime] = None) -> list[Event]:
    reference_time = _normalize_dt(now or datetime.now(timezone.utc))
    events = db.query(Event).order_by(Event.event_datetime.asc()).all()
    return [ev for ev in events if _normalize_dt(ev.event_datetime) > reference_time]


def search_events(
    db: Session,
    name: Optional[str] = None,
    venue: Optional[str] = None,
    category: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
) -> list[Event]:
    query = db.query(Event)

    if name:
        query = query.filter(Event.name.ilike(f"%{name.strip()}%"))
    if venue:
        query = query.filter(Event.venue.ilike(f"%{venue.strip()}%"))
    if category:
        query = query.filter(Event.category.ilike(f"%{category.strip()}%"))
    if min_price is not None:
        query = query.filter(Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.filter(Event.ticket_price <= max_price)

    events = query.order_by(Event.event_datetime.asc()).all()

    if start_date is not None:
        norm_start = _normalize_dt(start_date)
        events = [ev for ev in events if _normalize_dt(ev.event_datetime) >= norm_start]
    if end_date is not None:
        norm_end = _normalize_dt(end_date)
        events = [ev for ev in events if _normalize_dt(ev.event_datetime) <= norm_end]

    return events


def get_event_or_404(db: Session, event_id: int) -> Event:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise NotFoundError(f"Event with id {event_id} not found")
    return event


def update_event(db: Session, event_id: int, payload: EventUpdate) -> Event:
    event = get_event_or_404(db, event_id)

    if payload.event_code is not None:
        new_code = payload.event_code.strip()
        duplicate = (
            db.query(Event)
            .filter(Event.event_code == new_code, Event.id != event_id)
            .first()
        )
        if duplicate:
            raise ConflictError(f"Event with code '{new_code}' already exists")
        event.event_code = new_code

    if payload.name is not None:
        event.name = payload.name.strip()
    if payload.venue is not None:
        event.venue = payload.venue.strip()
    if payload.category is not None:
        event.category = payload.category.strip()
    if payload.event_datetime is not None:
        event.event_datetime = _normalize_dt(payload.event_datetime)
    if payload.ticket_price is not None:
        event.ticket_price = payload.ticket_price
    if payload.seats_available is not None:
        event.seats_available = payload.seats_available

    db.commit()
    db.refresh(event)
    return event


def delete_event(db: Session, event_id: int) -> None:
    event = get_event_or_404(db, event_id)
    db.delete(event)
    db.commit()