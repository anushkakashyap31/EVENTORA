import { useAuth } from "../context/AuthContext";

export default function Navbar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xl font-bold tracking-wider text-amber-400">EVENTORA</span>
          <p className="text-xs text-slate-400">
            Discover Experiences. Book Moments. Make Memories.
          </p>
        </div>

        {user && (
          <nav className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("events")}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === "events"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Events
            </button>
            <button
              onClick={() => setActiveTab("bookings")}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                activeTab === "bookings"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              My Bookings
            </button>
            {user.role === "admin" && (
              <button
                onClick={() => setActiveTab("admin")}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === "admin"
                    ? "bg-amber-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Admin Console
              </button>
            )}
          </nav>
        )}

        {user && (
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-100">{user.name}</p>
              <p className="text-xs text-amber-400 uppercase">{user.role}</p>
            </div>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}