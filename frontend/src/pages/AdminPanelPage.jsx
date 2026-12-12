import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AdminEventModal from "../components/AdminEventModal";

export default function AdminPanelPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadEvents = useCallback(async () => {
    try {
      const data = await api.searchEvents({}, token);
      setEvents(data);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  }, [token]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSaveEvent = async (payload) => {
    setFeedback({ type: "", text: "" });
    try {
      if (editingEvent) {
        await api.updateEvent(editingEvent.id, payload, token);
        setFeedback({ type: "success", text: "Event updated." });
      } else {
        await api.createEvent(payload, token);
        setFeedback({ type: "success", text: "Event created." });
      }
      await loadEvents();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
      throw err;
    }
  };

  const handleDelete = async (eventId) => {
    setFeedback({ type: "", text: "" });
    try {
      await api.deleteEvent(eventId, token);
      setFeedback({ type: "success", text: "Event deleted." });
      await loadEvents();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleAddSeats = async (eventId) => {
    const seatsToAdd = Number(seatInputs[eventId] || 0);
    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
      setFeedback({ type: "error", text: "Enter a whole number of seats (>= 1)." });
      return;
    }
    setFeedback({ type: "", text: "" });
    try {
      await api.addSeats(eventId, seatsToAdd, token);
      setSeatInputs((prev) => ({ ...prev, [eventId]: "" }));
      setFeedback({ type: "success", text: `Added ${seatsToAdd} seats.` });
      await loadEvents();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Admin Console</h1>
          <p className="text-sm text-slate-400">
            Create, edit, or remove events and top up seat inventory.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingEvent(null);
            setModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
        >
          + New Event
        </button>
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

      <div className="space-y-3">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-mono text-amber-400">{ev.event_code}</p>
              <h3 className="text-base font-bold text-slate-100">{ev.name}</h3>
              <p className="text-xs text-slate-400">
                {ev.venue} • {ev.category} • ₹{ev.ticket_price} • Seats:{" "}
                <strong className="text-slate-200">{ev.seats_available}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min="1"
                placeholder="+ Seats"
                value={seatInputs[ev.id] || ""}
                onChange={(e) =>
                  setSeatInputs((prev) => ({ ...prev, [ev.id]: e.target.value }))
                }
                className="w-24 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
              <button
                onClick={() => handleAddSeats(ev.id)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-emerald-300"
              >
                Add Seats
              </button>
              <button
                onClick={() => {
                  setEditingEvent(ev);
                  setModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300"
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(ev.id)}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-xs font-medium text-rose-200"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <AdminEventModal
          editingEvent={editingEvent}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveEvent}
        />
      )}
    </div>
  );
}