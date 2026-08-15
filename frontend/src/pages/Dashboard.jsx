import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Each role sees a different set of module placeholders. As Sprints 2-6
// are built, these become real feature routes instead of stubs.
const MODULES_BY_ROLE = {
  Patient: ["Book Appointment", "Symptom Triage", "My Prescriptions", "My Records"],
  Doctor: ["My Appointments", "Patient Records", "Prescribe Medication"],
  Nurse: ["Patient Records", "Bed & Resource Tracker"],
  Receptionist: ["Book Appointment", "Patient Registration", "Appointment Calendar"],
  Administrator: ["Manage Staff", "Bed & Resource Tracker", "System Reports"],
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const modules = MODULES_BY_ROLE[user?.role] || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Smart Hospital Records System</p>
            <h1 className="text-lg font-semibold text-slate-900">
              Welcome, {user?.fullName}
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-600 hover:text-slate-900 border border-slate-300 rounded px-3 py-1.5"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-medium uppercase tracking-wide bg-teal-100 text-teal-800 px-2 py-1 rounded">
            {user?.role}
          </span>
          <span className="text-sm text-slate-500">role-based view</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <div
              key={mod}
              className="bg-white border border-slate-200 rounded-lg p-5 hover:border-teal-600 transition-colors cursor-not-allowed"
              title="Coming in a later sprint"
            >
              <h2 className="font-medium text-slate-900">{mod}</h2>
              <p className="text-xs text-slate-400 mt-1">Sprint 2+ — not yet built</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
