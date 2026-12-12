import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import AuthForm from "./components/AuthForm";
import EventsDashboard from "./pages/EventsDashboard";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminPanelPage from "./pages/AdminPanelPage";

function EventoraShell() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("events");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        {!user ? (
          <AuthForm onSuccess={() => setActiveTab("events")} />
        ) : activeTab === "bookings" ? (
          <MyBookingsPage />
        ) : activeTab === "admin" && user.role === "admin" ? (
          <AdminPanelPage />
        ) : (
          <EventsDashboard />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <EventoraShell />
    </AuthProvider>
  );
}