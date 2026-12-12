# EVENTORA
# EVENTORA — Event Ticket Booking System

**Discover Experiences. Book Moments. Make Memories.**

EVENTORA is a full-stack event ticket booking application built with **FastAPI**, **SQLAlchemy**, **SQLite**, **React**, **Vite**, and **Tailwind CSS**. It supports role-based authentication (`user` and `admin`), event creation and seat inventory management, event discovery with multi-criteria filtering, atomic seat reservation with snapshot pricing, and pre-event booking cancellation.

---

## Features

### Authentication & Role-Based Access
- User registration (`POST /api/auth/register`) with `user` (attendee) or `admin` (organizer) role selection.
- JWT-based login (`POST /api/auth/login`) with salted password hashing (`bcrypt`).
- Role-protected endpoints separating attendee actions from admin-only event and seat management.

### Event Management & Discovery (Admin & User)
- **Admin Event CRUD:** Create, update, and delete events (`POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`) with unique `event_code` enforcement.
- **Seat Inventory Top-Up:** Admins can add extra seats to an existing event (`POST /api/events/:id/add-seats`).
- **Upcoming Events & Search:** View upcoming events (`GET /api/events`) and search/filter (`GET /api/events/search`) by event name, venue, category, date/time range (`start_date`, `end_date`), and price range (`min_price`, `max_price`).

### Ticket Booking & Cancellation
- **Ticket Reservation (`POST /api/events/:id/book`):**
  - Enforces positive whole-number ticket counts (`tickets >= 1`).
  - Rejects bookings for past or already-started events and bookings exceeding available seats without mutating seat counts on failure.
  - Calculates and stores snapshot `total_price` (`ticket_price * tickets`) at booking time.
- **Booking History & Cancellation (`GET /api/bookings/me`, `POST /api/bookings/:id/cancel`):**
  - Displays user bookings with status (`confirmed` / `cancelled`).
  - Allows the booking owner to cancel confirmed bookings prior to event start, restoring seats and preventing duplicate cancellations.

---

## Tech Stack & Project Structure

- **Backend:** Python 3.12, FastAPI, SQLAlchemy ORM, SQLite, Pydantic v2, `python-jose`, `passlib` (`bcrypt`), `pytest`
- **Frontend:** React 18, Vite, Tailwind CSS

```text
EVENTORA/
├── .gitignore
├── README.md
├── prompts/                  # Raw, unedited AI session exports/copies
├── screenshots/              # UI verification screenshots
├── backend/
│   ├── .env.example
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── auth.py
│   │   ├── exceptions.py
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   ├── events.py
│   │   │   └── bookings.py
│   │   └── services/
│   │       ├── auth_service.py
│   │       ├── event_service.py
│   │       └── booking_service.py
│   └── tests/
│       ├── conftest.py
│       ├── test_auth.py
│       ├── test_events.py
│       └── test_bookings.py
└── frontend/
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── components/
        └── pages/
```

---

## Local Setup & Running the Application

### 1. Backend Setup (FastAPI + SQLite)

```powershell
cd EVENTORA\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Generate a strong `JWT_SECRET_KEY` and update `backend\.env`:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Start the FastAPI server (`http://127.0.0.1:8000`):

```powershell
uvicorn app.main:app --reload
```

### 2. Frontend Setup (React + Vite + Tailwind CSS)

In a second terminal:

```powershell
cd EVENTORA\frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## Test Report

Run the backend test suite from `EVENTORA\backend` with the virtual environment activated:

```powershell
pytest -v
```

### Summary of Executed Tests (`13 passed`)
- `tests/test_auth.py` (`3 passed`): User registration & JWT login flow, duplicate email conflict rejection (`409`), and invalid password rejection (`401`).
- `tests/test_events.py` (`4 passed`): Admin event create/update/delete (`201`/`200`/`204`), non-admin creation forbidden (`403`), duplicate `event_code` rejection on create and update (`409`), and upcoming event filtering + multi-parameter search (`name`, `venue`, `category`, price range).
- `tests/test_bookings.py` (`6 passed`): Ticket booking seat deduction & total price calculation (`201`), invalid ticket count rejection (`0`, negative, over-capacity, non-integer) without mutating seats, past-event booking rejection (`400`), admin seat top-up (`200`), booking cancellation with seat restoration & double-cancellation prevention, and unauthorized cross-user cancellation rejection (`403`).

---

## Screenshots

Placed captured PNG images inside `screenshots/`:


---

## My AI Usage

- **AI Tools Used:** Gemini (conversational coding and debugging assistant).
- **How AI Assisted:**
  - Helped structure the initial FastAPI service/router/test layout and React + Tailwind views for EVENTORA.
  - Assisted in generating a `JWT_SECRET_KEY` setup command, diagnosing a blank initial Vite screen by adding `vite.config.js` with `@vitejs/plugin-react` and `@tailwindcss/vite`, and organizing documentation.
- **Verification & Ownership:**
  - All backend tests were executed directly via `pytest -v` (`13 passed`), and end-to-end flows (registration, login, admin event creation, attendee ticket booking, and viewing bookings) were manually verified in the browser across `http://127.0.0.1:8000` and `http://localhost:5173`.
  - Raw AI session transcripts/exports are stored in `prompts/` (with any sensitive secrets/tokens redacted if applicable), and commits involving AI assistance include `Co-authored-by:` trailers.