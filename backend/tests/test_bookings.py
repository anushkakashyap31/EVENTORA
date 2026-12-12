from datetime import datetime, timedelta, timezone


def test_book_tickets_updates_seats_and_calculates_total_price(client, user_headers, upcoming_event):
    initial_seats = upcoming_event.seats_available
    res = client.post(
        f"/api/events/{upcoming_event.id}/book",
        headers=user_headers,
        json={"tickets": 3},
    )
    assert res.status_code == 201
    booking = res.json()
    assert booking["tickets"] == 3
    assert booking["total_price"] == upcoming_event.ticket_price * 3
    assert booking["status"] == "confirmed"
    assert booking["booked_at"] is not None

    events_res = client.get("/api/events", headers=user_headers)
    ev = next(e for e in events_res.json() if e["id"] == upcoming_event.id)
    assert ev["seats_available"] == initial_seats - 3


def test_invalid_ticket_counts_rejected_without_changing_seats(client, user_headers, upcoming_event):
    initial_seats = upcoming_event.seats_available

    for bad_payload in [{"tickets": 0}, {"tickets": -2}, {"tickets": initial_seats + 5}, {"tickets": 1.5}]:
        res = client.post(
            f"/api/events/{upcoming_event.id}/book",
            headers=user_headers,
            json=bad_payload,
        )
        assert res.status_code in (400, 422)

    events_res = client.get("/api/events", headers=user_headers)
    ev = next(e for e in events_res.json() if e["id"] == upcoming_event.id)
    assert ev["seats_available"] == initial_seats


def test_cannot_book_past_event(client, user_headers, db_session):
    from app.models import Event

    past_ev = Event(
        event_code="EVT-EXPIRED",
        name="Past Concert",
        venue="Main Stage",
        category="concert",
        event_datetime=datetime.now(timezone.utc) - timedelta(hours=1),
        ticket_price=500.0,
        seats_available=25,
    )
    db_session.add(past_ev)
    db_session.commit()
    db_session.refresh(past_ev)

    res = client.post(
        f"/api/events/{past_ev.id}/book",
        headers=user_headers,
        json={"tickets": 1},
    )
    assert res.status_code == 400


def test_admin_can_add_seats(client, admin_headers, user_headers, upcoming_event):
    before = upcoming_event.seats_available
    res = client.post(
        f"/api/events/{upcoming_event.id}/add-seats",
        headers=admin_headers,
        json={"seats": 50},
    )
    assert res.status_code == 200
    assert res.json()["seats_available"] == before + 50


def test_cancel_booking_restores_seats_and_prevents_double_cancel(client, user_headers, upcoming_event):
    book_res = client.post(
        f"/api/events/{upcoming_event.id}/book",
        headers=user_headers,
        json={"tickets": 4},
    )
    booking_id = book_res.json()["id"]

    cancel_res = client.post(f"/api/bookings/{booking_id}/cancel", headers=user_headers)
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    events_res = client.get("/api/events", headers=user_headers)
    ev = next(e for e in events_res.json() if e["id"] == upcoming_event.id)
    assert ev["seats_available"] == upcoming_event.seats_available

    second_cancel = client.post(f"/api/bookings/{booking_id}/cancel", headers=user_headers)
    assert second_cancel.status_code == 400


def test_other_user_cannot_cancel_booking(client, user_headers, other_user_headers, upcoming_event):
    book_res = client.post(
        f"/api/events/{upcoming_event.id}/book",
        headers=user_headers,
        json={"tickets": 2},
    )
    booking_id = book_res.json()["id"]

    forbidden_res = client.post(f"/api/bookings/{booking_id}/cancel", headers=other_user_headers)
    assert forbidden_res.status_code == 403