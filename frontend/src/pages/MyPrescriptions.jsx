import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/prescriptions/me").then(({ data }) => setPrescriptions(data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">My Prescriptions</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : prescriptions.length === 0 ? (
          <p className="text-sm text-slate-500">No prescriptions yet.</p>
        ) : (
          <div className="space-y-4">
            {prescriptions.map((p) => (
              <div key={p._id} className="bg-white border border-slate-200 rounded-lg p-4">
                <p className="text-xs text-slate-500 mb-2">
                  Prescribed by Dr. {p.doctor?.fullName} · Started {p.startDate} · {p.status}
                </p>
                <div className="space-y-2">
                  {p.medications.map((m, i) => (
                    <div key={i} className="border-l-2 border-teal-600 pl-3">
                      <p className="text-sm font-medium text-slate-900">{m.drugName} — {m.dosage}</p>
                      <p className="text-xs text-slate-500">
                        {m.timesPerDay}x daily at {m.doseTimes.join(", ")} · {m.durationDays} days
                      </p>
                      {m.interactionWarnings?.length > 0 && (
                        <p className="text-xs text-amber-700 mt-1">
                          ⚠ Your doctor was alerted to a possible interaction with {m.interactionWarnings.map((w) => w.withDrug).join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
