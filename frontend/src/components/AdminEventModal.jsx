import { useEffect, useState } from "react";

const EMPTY_FORM = {
  event_code: "",
  name: "",
  venue: "",
  category: "concert",
  event_datetime: "",
  ticket_price: 500,
  seats_available: 100,
};

function toLocalInputValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default function AdminEventModal({ editingEvent, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setForm({
        event_code: editingEvent.event_code,
        name: editingEvent.name,
        venue: editingEvent.venue,
        category: editingEvent.category,
        event_datetime: toLocalInputValue(editingEvent.event_datetime),
        ticket_price: editingEvent.ticket_price,
        seats_available: editingEvent.seats_available,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingEvent]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        event_datetime: new Date(form.event_datetime).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-30">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg">
        <h3 className="text-lg font-bold text-slate-100 mb-4">
          {editingEvent ? "Update Event" : "Create New Event"}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Event Code</label>
              <input
                type="text"
                name="event_code"
                required
                value={form.event_code}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
                placeholder="EVT-2026-01"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Event Name</label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Venue</label>
            <input
              type="text"
              name="venue"
              required
              value={form.venue}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              name="event_datetime"
              required
              value={form.event_datetime}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Ticket Price (₹)</label>
              <input
                type="number"
                name="ticket_price"
                min="0"
                step="0.01"
                required
                value={form.ticket_price}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Seats Available</label>
              <input
                type="number"
                name="seats_available"
                min="0"
                required
                value={form.seats_available}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-semibold text-sm"
            >
              {saving ? "Saving..." : "Save Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}