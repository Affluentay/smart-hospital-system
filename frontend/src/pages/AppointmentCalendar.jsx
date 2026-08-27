import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const riskColor = {
  Low: "bg-green-50 text-green-700",
  Medium: "bg-amber-50 text-amber-700",
  High: "bg-red-50 text-red-700",
};

export default function AppointmentCalendar() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api.get("/appointments", { params: { date } }).then(({ data }) => setAppointments(data)).finally(() => setLoading(false));
  }, [date]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Appointment Calendar</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
          className="border border-slate-300 rounded px-3 py-2 text-sm mb-6" />

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No appointments scheduled for this date.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {appointments.map((a) => (
              <div key={a._id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{a.time} — {a.patient?.fullName}</p>
                  <p className="text-xs text-slate-500">Dr. {a.doctor?.fullName} · {a.department}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${riskColor[a.nonAttendanceRisk?.level] || "bg-slate-100 text-slate-600"}`}>
                    {a.nonAttendanceRisk?.level || "—"} risk
                  </span>
                  <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">{a.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
