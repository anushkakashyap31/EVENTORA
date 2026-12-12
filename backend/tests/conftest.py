from datetime import datetime, timedelta, timezone
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.auth import create_access_token, hash_password
from app.database import Base, get_db
from app.main import app
from app.models import Event, User, UserRole

TEST_DATABASE_URL = "sqlite://"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def db_session():
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture()
def admin_user(db_session) -> User:
    user = User(
        name="Admin User",
        email="admin@eventora.dev",
        password_hash=hash_password("AdminPass123"),
        role=UserRole.ADMIN,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def regular_user(db_session) -> User:
    user = User(
        name="Anushka User",
        email="anushka@eventora.dev",
        password_hash=hash_password("UserPass123"),
        role=UserRole.USER,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def other_user(db_session) -> User:
    user = User(
        name="Other User",
        email="other@eventora.dev",
        password_hash=hash_password("OtherPass123"),
        role=UserRole.USER,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture()
def admin_headers(admin_user: User) -> dict:
    token = create_access_token(user_id=admin_user.id, role=admin_user.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def user_headers(regular_user: User) -> dict:
    token = create_access_token(user_id=regular_user.id, role=regular_user.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def other_user_headers(other_user: User) -> dict:
    token = create_access_token(user_id=other_user.id, role=other_user.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def upcoming_event(db_session) -> Event:
    ev = Event(
        event_code="EVT-CONCERT-101",
        name="Indore Indie Night",
        venue="Abhay Prashal",
        category="concert",
        event_datetime=datetime.now(timezone.utc) + timedelta(days=5),
        ticket_price=799.0,
        seats_available=100,
    )
    db_session.add(ev)
    db_session.commit()
    db_session.refresh(ev)
    return ev