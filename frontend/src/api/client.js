const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, { method = "GET", body = null, token = null } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  getUpcomingEvents: (token) => request("/api/events", { token }),
  searchEvents: (params, token) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== "" && v !== null && v !== undefined) {
        query.append(k, v);
      }
    });
    const qs = query.toString();
    return request(`/api/events/search${qs ? `?${qs}` : ""}`, { token });
  },
  createEvent: (payload, token) =>
    request("/api/events", { method: "POST", body: payload, token }),
  updateEvent: (eventId, payload, token) =>
    request(`/api/events/${eventId}`, { method: "PUT", body: payload, token }),
  deleteEvent: (eventId, token) =>
    request(`/api/events/${eventId}`, { method: "DELETE", token }),
  bookTickets: (eventId, tickets, token) =>
    request(`/api/events/${eventId}/book`, { method: "POST", body: { tickets }, token }),
  addSeats: (eventId, seats, token) =>
    request(`/api/events/${eventId}/add-seats`, { method: "POST", body: { seats }, token }),
  getMyBookings: (token) => request("/api/bookings/me", { token }),
  cancelBooking: (bookingId, token) =>
    request(`/api/bookings/${bookingId}/cancel`, { method: "POST", token }),
};