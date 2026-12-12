export default function EventFilters({ filters, setFilters, onSearch, onReset }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
    >
      <input
        type="text"
        name="name"
        value={filters.name}
        onChange={handleChange}
        placeholder="Search by event name..."
        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
      />
      <input
        type="text"
        name="venue"
        value={filters.venue}
        onChange={handleChange}
        placeholder="Venue..."
        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
      />
      <select
        name="category"
        value={filters.category}
        onChange={handleChange}
        className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
      >
        <option value="">All Categories</option>
        <option value="concert">Concert</option>
        <option value="conference">Conference</option>
        <option value="sports">Sports</option>
        <option value="theatre">Theatre</option>
      </select>
      <div className="flex gap-2">
        <input
          type="number"
          name="min_price"
          min="0"
          step="0.01"
          value={filters.min_price}
          onChange={handleChange}
          placeholder="Min ₹"
          className="w-1/2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
        />
        <input
          type="number"
          name="max_price"
          min="0"
          step="0.01"
          value={filters.max_price}
          onChange={handleChange}
          placeholder="Max ₹"
          className="w-1/2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
        />
      </div>

      <div>
        <label className="block text-[11px] text-slate-400 mb-1">From Date/Time</label>
        <input
          type="datetime-local"
          name="start_date"
          value={filters.start_date}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
        />
      </div>
      <div>
        <label className="block text-[11px] text-slate-400 mb-1">To Date/Time</label>
        <input
          type="datetime-local"
          name="end_date"
          value={filters.end_date}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
        />
      </div>

      <div className="sm:col-span-2 flex items-end justify-end gap-2">
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 rounded-lg border border-slate-700 text-sm text-slate-300 hover:bg-slate-800"
        >
          Reset
        </button>
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm"
        >
          Filter Events
        </button>
      </div>
    </form>
  );
}