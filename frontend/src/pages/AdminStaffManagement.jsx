import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function AdminStaffManagement() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/staff")
      .then(({ data }) => setStaff(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Manage Staff</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-sm text-slate-500">Loading staff...</p>
        ) : staff.length === 0 ? (
          <p className="text-sm text-slate-500">No staff registered yet.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {staff.map((s) => (
              <div key={s._id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{s.fullName}</p>
                  <p className="text-xs text-slate-500">{s.specialisation || "No specialisation set"}</p>
                </div>
                <span className="text-xs font-medium uppercase tracking-wide bg-teal-100 text-teal-800 px-2 py-1 rounded">
                  {s.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
