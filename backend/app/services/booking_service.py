from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy.orm import Session, joinedload

from app.exceptions import DomainError, ForbiddenError, NotFoundError
from app.models import Booking, BookingStatus, Event, User
from app.services.event_service import _normalize_dt, get_event_or_404


def validate_ticket_count(tickets: Any, seats_available: int) -> int:
    # Reject booleans (since isinstance(True, int) is True in Python), floats, strings, etc.
    if isinstance(tickets, bool) or not isinstance(tickets, int):
        raise DomainError("Ticket count must be a whole number", status_code=400)
    if tickets < 1:
        raise DomainError("Ticket count must be at least 1", status_code=400)
    if tickets > seats_available:
        raise DomainError(
            f"Only {seats_available} seat(s) available for this event", status_code=400
        )
    return tickets


def book_tickets(
    db: Session,
    event_id: int,
    user: User,
    tickets: Any,
    now: Optional[datetime] = None,
) -> Booking:
    event = get_event_or_404(db, event_id)
    current_time = _normalize_dt(now or datetime.now(timezone.utc))

    if _normalize_dt(event.event_datetime) <= current_time:
        raise DomainError("Cannot book tickets for an event that has already started or passed", status_code=400)

    valid_tickets = validate_ticket_count(tickets, event.seats_available)

    event.seats_available -= valid_tickets
    total_price = round(event.ticket_price * valid_tickets, 2)

    booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=valid_tickets,
        total_price=total_price,
        booked_at=current_time,
        status=BookingStatus.CONFIRMED,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def add_event_seats(db: Session, event_id: int, seats: int) -> Event:
    if isinstance(seats, bool) or not isinstance(seats, int) or seats < 1:
        raise DomainError("Seats to add must be a whole number of at least 1", status_code=400)
    event = get_event_or_404(db, event_id)
    event.seats_available += seats
    db.commit()
    db.refresh(event)
    return event


def get_user_bookings(db: Session, user_id: int) -> list[Booking]:
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.user_id == user_id)
        .order_by(Booking.booked_at.desc())
        .all()
    )


def cancel_booking(
    db: Session,
    booking_id: int,
    user: User,
    now: Optional[datetime] = None,
) -> Booking:
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.id == booking_id)
        .first()
    )
    if not booking:
        raise NotFoundError(f"Booking with id {booking_id} not found")

    if booking.user_id != user.id:
        raise ForbiddenError("You can only cancel your own bookings")

    if booking.status == BookingStatus.CANCELLED:
        raise DomainError("This booking has already been cancelled", status_code=400)

    current_time = _normalize_dt(now or datetime.now(timezone.utc))
    if booking.event and _normalize_dt(booking.event.event_datetime) <= current_time:
        raise DomainError("Cannot cancel a booking after the event has started", status_code=400)

    booking.status = BookingStatus.CANCELLED
    if booking.event:
        booking.event.seats_available += booking.tickets

    db.commit()
    db.refresh(booking)
    return booking