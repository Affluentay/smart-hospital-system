import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Each entry is either "built" (has a real path) or not yet built (path: null).
// This will keep growing as each sprint adds real features.
const MODULES_BY_ROLE = {
  Patient: [
    { label: "My Medical Profile", path: "/patient-profile" },
    { label: "Symptom Triage", path: "/triage" },
    { label: "Book Appointment", path: "/book-appointment" },
    { label: "My Appointments", path: "/my-appointments" },
    { label: "My Prescriptions", path: "/my-prescriptions" },
  ],
  Doctor: [
    { label: "My Profile", path: "/staff-profile" },
    { label: "Patient Directory", path: "/patients" },
    { label: "My Appointments", path: "/my-appointments" },
    { label: "Prescribe Medication", path: "/prescribe" },
  ],
  Nurse: [
    { label: "My Profile", path: "/staff-profile" },
    { label: "Patient Directory", path: "/patients" },
    { label: "Bed & Resource Tracker", path: "/resources" },
  ],
  Receptionist: [
    { label: "My Profile", path: "/staff-profile" },
    { label: "Patient Directory", path: "/patients" },
    { label: "Book Appointment", path: "/book-appointment" },
    { label: "Appointment Calendar", path: "/appointments-calendar" },
  ],
  Administrator: [
    { label: "My Profile", path: "/staff-profile" },
    { label: "Manage Staff", path: "/admin/staff" },
    { label: "Appointment Calendar", path: "/appointments-calendar" },
    { label: "Bed & Resource Tracker", path: "/resources" },
    { label: "System Reports", path: null },
  ],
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
            <h1 className="text-lg font-semibold text-slate-900">Welcome, {user?.fullName}</h1>
          </div>
          <button onClick={handleLogout} className="text-sm text-slate-600 hover:text-slate-900 border border-slate-300 rounded px-3 py-1.5">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-xs font-medium uppercase tracking-wide bg-teal-100 text-teal-800 px-2 py-1 rounded">{user?.role}</span>
          <span className="text-sm text-slate-500">role-based view</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <button
              key={mod.label}
              disabled={!mod.path}
              onClick={() => mod.path && navigate(mod.path)}
              className={`text-left bg-white border rounded-lg p-5 transition-colors ${
                mod.path
                  ? "border-slate-200 hover:border-teal-600 cursor-pointer"
                  : "border-slate-200 cursor-not-allowed opacity-70"
              }`}
              title={mod.path ? "" : "Coming in a later sprint"}
            >
              <h2 className="font-medium text-slate-900">{mod.label}</h2>
              <p className="text-xs text-slate-400 mt-1">{mod.path ? "Available" : "Not yet built"}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
