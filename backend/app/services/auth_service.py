from sqlalchemy.orm import Session

from app.auth import create_access_token, hash_password, verify_password
from app.exceptions import ConflictError, DomainError
from app.models import User
from app.schemas import TokenResponse, UserLogin, UserRegister, UserResponse


def register_user(db: Session, payload: UserRegister) -> UserResponse:
    normalized_email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == normalized_email).first()
    if existing:
        raise ConflictError("An account with this email already exists")

    user = User(
        name=payload.name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserResponse.model_validate(user)


def login_user(db: Session, payload: UserLogin) -> TokenResponse:
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise DomainError("Invalid email or password", status_code=401)

    token = create_access_token(user_id=user.id, role=user.role)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(user),
    )