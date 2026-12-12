export default function BookingCard({ booking, onCancel, cancellingId }) {
  const eventStart = booking.event?.event_datetime
    ? new Date(booking.event.event_datetime).getTime()
    : 0;
  const canCancel =
    booking.status === "confirmed" && (!booking.event || eventStart > Date.now());

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
              booking.status === "confirmed"
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-rose-500/15 text-rose-300"
            }`}
          >
            {booking.status}
          </span>
          <span className="text-xs text-slate-400">Booking #{booking.id}</span>
        </div>

        <h3 className="text-base font-bold text-slate-100">
          {booking.event?.name || `Event #${booking.event_id}`}
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          {booking.event?.venue ? `${booking.event.venue} • ` : ""}
          Booked on {new Date(booking.booked_at).toLocaleString()}
        </p>
        <p className="text-sm text-slate-300 mt-2">
          Tickets: <strong className="text-amber-400">{booking.tickets}</strong> • Total Paid:{" "}
          <strong className="text-amber-400">₹{booking.total_price}</strong>
        </p>
      </div>

      {canCancel && (
        <button
          onClick={() => onCancel(booking.id)}
          disabled={cancellingId === booking.id}
          className="px-4 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-sm font-medium transition disabled:opacity-50"
        >
          {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
        </button>
      )}
    </div>
  );
}