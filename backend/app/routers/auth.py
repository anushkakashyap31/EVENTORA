from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.exceptions import DomainError, to_http_exception
from app.schemas import TokenResponse, UserLogin, UserRegister, UserResponse
from app.services.auth_service import login_user, register_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    try:
        return register_user(db, payload)
    except DomainError as exc:
        raise to_http_exception(exc)


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    try:
        return login_user(db, payload)
    except DomainError as exc:
        raise to_http_exception(exc)