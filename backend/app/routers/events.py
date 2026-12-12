from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.auth import get_current_user, require_admin
from app.database import get_db
from app.exceptions import DomainError, to_http_exception
from app.models import User
from app.schemas import (
    AddSeatsRequest,
    BookTicketsRequest,
    BookingResponse,
    EventCreate,
    EventResponse,
    EventUpdate,
)
from app.services.booking_service import add_event_seats, book_tickets
from app.services.event_service import (
    create_event,
    delete_event,
    list_upcoming_events,
    search_events,
    update_event,
)

router = APIRouter(prefix="/api/events", tags=["Events"])


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_new_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    try:
        return create_event(db, payload)
    except DomainError as exc:
        raise to_http_exception(exc)


@router.get("", response_model=list[EventResponse])
def get_upcoming(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    return list_upcoming_events(db)


@router.get("/search", response_model=list[EventResponse])
def search(
    name: Optional[str] = Query(default=None),
    venue: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    start_date: Optional[datetime] = Query(default=None),
    end_date: Optional[datetime] = Query(default=None),
    min_price: Optional[float] = Query(default=None, ge=0),
    max_price: Optional[float] = Query(default=None, ge=0),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    return search_events(
        db=db,
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )


@router.put("/{event_id}", response_model=EventResponse)
def update_existing_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    try:
        return update_event(db, event_id, payload)
    except DomainError as exc:
        raise to_http_exception(exc)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_existing_event(
    event_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    try:
        delete_event(db, event_id)
    except DomainError as exc:
        raise to_http_exception(exc)


@router.post("/{event_id}/book", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def book_event_tickets(
    event_id: int,
    payload: BookTicketsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return book_tickets(db, event_id=event_id, user=current_user, tickets=payload.tickets)
    except DomainError as exc:
        raise to_http_exception(exc)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    try:
        return add_event_seats(db, event_id=event_id, seats=payload.seats)
    except DomainError as exc:
        raise to_http_exception(exc)