from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, bookings, events

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="EVENTORA API",
    description="Discover Experiences. Book Moments. Make Memories.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/")
def health_check():
    return {"status": "ok", "app": "EVENTORA"}