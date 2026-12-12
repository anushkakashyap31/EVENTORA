import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import BookingCard from "../components/BookingCard";

export default function MyBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getMyBookings(token);
      setBookings(data);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId);
    setFeedback({ type: "", text: "" });
    try {
      await api.cancelBooking(bookingId, token);
      setFeedback({ type: "success", text: "Booking cancelled and seats restored." });
      await loadBookings();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">My Bookings</h1>
        <p className="text-sm text-slate-400">
          Manage your reservations or cancel before an event begins.
        </p>
      </div>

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
        <p className="text-slate-400 text-sm">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}