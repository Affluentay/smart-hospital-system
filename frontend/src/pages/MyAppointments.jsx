import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function MyAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get("/appointments/me").then(({ data }) => setAppointments(data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const cancel = async (id) => {
    await api.put(`/appointments/${id}/cancel`);
    load();
  };

  const markStatus = async (id, status) => {
    await api.put(`/appointments/${id}/mark-status`, { status });
    load();
  };

  const statusColor = {
    Scheduled: "bg-teal-100 text-teal-800",
    Completed: "bg-slate-100 text-slate-600",
    Cancelled: "bg-red-100 text-red-700",
    Missed: "bg-orange-100 text-orange-700",
  };

  const riskColor = {
    Low: "bg-green-50 text-green-700",
    Medium: "bg-amber-50 text-amber-700",
    High: "bg-red-50 text-red-700",
  };

  const isPast = (a) => new Date(`${a.date}T${a.time}:00`) < new Date();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">My Appointments</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments yet.</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a._id} className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {a.date} at {a.time} — {a.department}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {user?.role === "Patient" ? `Dr. ${a.doctor?.fullName}` : a.patient?.fullName}
                      {a.triage?.urgency ? ` · ${a.triage.urgency} priority` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Non-attendance risk is a staff-facing operational signal — not shown to patients */}
                    {user?.role === "Doctor" && a.nonAttendanceRisk?.level && (
                      <span className={`text-xs font-medium px-2 py-1 rounded ${riskColor[a.nonAttendanceRisk.level]}`}>
                        {a.nonAttendanceRisk.level} no-show risk
                      </span>
                    )}
                    <span className={`text-xs font-medium px-2 py-1 rounded ${statusColor[a.status]}`}>{a.status}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-3">
                  {a.status === "Scheduled" && !isPast(a) && (
                    <button onClick={() => cancel(a._id)} className="text-xs text-red-600 hover:underline">
                      Cancel
                    </button>
                  )}
                  {user?.role === "Doctor" && a.status === "Scheduled" && isPast(a) && (
                    <>
                      <button onClick={() => markStatus(a._id, "Completed")} className="text-xs text-teal-700 hover:underline">
                        Mark Completed
                      </button>
                      <button onClick={() => markStatus(a._id, "Missed")} className="text-xs text-orange-600 hover:underline">
                        Mark Missed (no-show)
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
