import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import EventCard from "../components/EventCard";
import EventFilters from "../components/EventFilters";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
};

export default function EventsDashboard() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [bookingLoadingId, setBookingLoadingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const data = await api.getUpcomingEvents(token);
      setEvents(data);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadUpcoming();
  }, [loadUpcoming]);

  const handleSearch = async () => {
    setLoading(true);
    setFeedback({ type: "", text: "" });
    try {
      const payload = {
        ...filters,
        start_date: filters.start_date ? new Date(filters.start_date).toISOString() : "",
        end_date: filters.end_date ? new Date(filters.end_date).toISOString() : "",
      };
      const data = await api.searchEvents(payload, token);
      setEvents(data);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    loadUpcoming();
  };

  const handleBook = async (eventId, tickets) => {
    setBookingLoadingId(eventId);
    setFeedback({ type: "", text: "" });
    try {
      const booking = await api.bookTickets(eventId, tickets, token);
      setFeedback({
        type: "success",
        text: `Booked ${booking.tickets} ticket(s) — Total ₹${booking.total_price}`,
      });
      await loadUpcoming();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setBookingLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Upcoming Experiences</h1>
        <p className="text-sm text-slate-400">
          Browse, filter, and reserve seats for live events.
        </p>
      </div>

      <EventFilters
        filters={filters}
        setFilters={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {feedback.text && (
        <div
          className={`p-3.5 rounded-xl border text-sm ${
            feedback.type === "error"
              ? "bg-rose-950/60 border-rose-800 text-rose-200"
              : "bg-emerald-950/60 border-emerald-800 text-emerald-200"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <p className="text-slate-400 text-sm">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          No matching events found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              onBook={handleBook}
              bookingLoading={bookingLoadingId === ev.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}