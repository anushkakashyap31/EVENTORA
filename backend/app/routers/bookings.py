from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.exceptions import DomainError, to_http_exception
from app.models import User
from app.schemas import BookingResponse
from app.services.booking_service import cancel_booking, get_user_bookings

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("/me", response_model=list[BookingResponse])
def my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_bookings(db, user_id=current_user.id)


@router.post("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_user_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return cancel_booking(db, booking_id=booking_id, user=current_user)
    except DomainError as exc:
        raise to_http_exception(exc)