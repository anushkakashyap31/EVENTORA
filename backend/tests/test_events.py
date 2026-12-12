from datetime import datetime, timedelta, timezone


def test_admin_can_create_update_and_delete_event(client, admin_headers):
    future_dt = (datetime.now(timezone.utc) + timedelta(days=10)).isoformat()
    create_res = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "EVT-TECH-2026",
            "name": "Cloud & Craft Summit",
            "venue": "Brilliant Convention Centre",
            "category": "conference",
            "event_datetime": future_dt,
            "ticket_price": 1200.0,
            "seats_available": 150,
        },
    )
    assert create_res.status_code == 201
    created = create_res.json()
    event_id = created["id"]
    assert created["event_code"] == "EVT-TECH-2026"

    update_res = client.put(
        f"/api/events/{event_id}",
        headers=admin_headers,
        json={"name": "Cloud & Craft Summit Updated", "ticket_price": 1500.0},
    )
    assert update_res.status_code == 200
    assert update_res.json()["name"] == "Cloud & Craft Summit Updated"
    assert update_res.json()["ticket_price"] == 1500.0

    delete_res = client.delete(f"/api/events/{event_id}", headers=admin_headers)
    assert delete_res.status_code == 204


def test_non_admin_cannot_create_event(client, user_headers):
    future_dt = (datetime.now(timezone.utc) + timedelta(days=3)).isoformat()
    res = client.post(
        "/api/events",
        headers=user_headers,
        json={
            "event_code": "EVT-DENIED",
            "name": "Blocked Event",
            "venue": "Hall A",
            "category": "theatre",
            "event_datetime": future_dt,
            "ticket_price": 300.0,
            "seats_available": 50,
        },
    )
    assert res.status_code == 403


def test_duplicate_event_code_rejected_on_create_and_update(client, admin_headers, upcoming_event):
    future_dt = (datetime.now(timezone.utc) + timedelta(days=6)).isoformat()
    dup_create = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": upcoming_event.event_code,
            "name": "Another Concert",
            "venue": "Arena",
            "category": "concert",
            "event_datetime": future_dt,
            "ticket_price": 500.0,
            "seats_available": 40,
        },
    )
    assert dup_create.status_code == 409

    second_res = client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "EVT-UNIQUE-99",
            "name": "Sports Gala",
            "venue": "Stadium",
            "category": "sports",
            "event_datetime": future_dt,
            "ticket_price": 400.0,
            "seats_available": 80,
        },
    )
    second_id = second_res.json()["id"]

    dup_update = client.put(
        f"/api/events/{second_id}",
        headers=admin_headers,
        json={"event_code": upcoming_event.event_code},
    )
    assert dup_update.status_code == 409


def test_upcoming_events_excludes_past_events_and_search_filters(client, admin_headers, user_headers, db_session):
    from app.models import Event

    past_event = Event(
        event_code="EVT-PAST-01",
        name="Old Drama",
        venue="City Hall",
        category="theatre",
        event_datetime=datetime.now(timezone.utc) - timedelta(days=2),
        ticket_price=250.0,
        seats_available=30,
    )
    db_session.add(past_event)
    db_session.commit()

    future_dt = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
    client.post(
        "/api/events",
        headers=admin_headers,
        json={
            "event_code": "EVT-SPORTS-77",
            "name": "City Cricket Finals",
            "venue": "Holkar Stadium",
            "category": "sports",
            "event_datetime": future_dt,
            "ticket_price": 900.0,
            "seats_available": 200,
        },
    )

    upcoming_res = client.get("/api/events", headers=user_headers)
    assert upcoming_res.status_code == 200
    codes = [e["event_code"] for e in upcoming_res.json()]
    assert "EVT-PAST-01" not in codes
    assert "EVT-SPORTS-77" in codes

    search_res = client.get(
        "/api/events/search",
        headers=user_headers,
        params={"category": "sports", "venue": "Holkar", "min_price": 500, "max_price": 1000},
    )
    assert search_res.status_code == 200
    assert len(search_res.json()) == 1
    assert search_res.json()[0]["event_code"] == "EVT-SPORTS-77"