import { useState } from "react";

export default function EventCard({ event, onBook, bookingLoading }) {
  const [tickets, setTickets] = useState(1);

  const eventDate = new Date(event.event_datetime);
  const hasStarted = eventDate.getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut || bookingLoading;

  const handleBook = (e) => {
    e.preventDefault();
    const qty = Number(tickets);
    if (!Number.isInteger(qty) || qty < 1) return;
    onBook(event.id, qty);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300">
            {event.category}
          </span>
          <span className="text-xs text-slate-400 font-mono">{event.event_code}</span>
        </div>

        <h3 className="text-lg font-bold text-slate-100">{event.name}</h3>
        <p className="text-sm text-slate-400 mt-1">{event.venue}</p>
        <p className="text-xs text-slate-400 mt-2">{eventDate.toLocaleString()}</p>

        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Ticket Price</p>
            <p className="text-lg font-bold text-amber-400">₹{event.ticket_price}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Seats Left</p>
            <p
              className={`text-sm font-semibold ${
                isSoldOut ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {isSoldOut ? "Sold Out" : event.seats_available}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleBook} className="flex items-center gap-2">
        <input
          type="number"
          min="1"
          max={Math.max(1, event.seats_available)}
          disabled={isDisabled}
          value={tickets}
          onChange={(e) => setTickets(e.target.value)}
          className="w-20 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isDisabled}
          className="flex-1 py-2 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
        >
          {hasStarted ? "Started" : isSoldOut ? "Sold Out" : "Book"}
        </button>
      </form>
    </div>
  );
}