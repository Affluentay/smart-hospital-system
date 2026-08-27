import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ResourceTracker() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newResource, setNewResource] = useState({ name: "", department: "", type: "Bed", total: 1 });
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.get("/resources").then(({ data }) => setResources(data)).finally(() => setLoading(false));
  };

  useEffect(load, []);
  // Simple polling every 30s so the dashboard reflects updates other staff make —
  // matches Chapter 3's "real-time dashboard using polling-based updates".
  useEffect(() => {
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const updateOccupied = async (id, occupied) => {
    await api.put(`/resources/${id}`, { occupied });
    load();
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/resources", newResource);
    setNewResource({ name: "", department: "", type: "Bed", total: 1 });
    load();
  };

  const statusColor = (occupied, total) => {
    const pct = total === 0 ? 0 : occupied / total;
    if (pct >= 0.9) return "bg-red-100 text-red-800";
    if (pct >= 0.6) return "bg-amber-100 text-amber-800";
    return "bg-green-100 text-green-800";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Bed &amp; Resource Tracker</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : resources.length === 0 ? (
          <p className="text-sm text-slate-500 mb-6">No resources tracked yet.</p>
        ) : (
          <div className="space-y-3 mb-8">
            {resources.map((r) => (
              <div key={r._id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">{r.department} · {r.type}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${statusColor(r.occupied, r.total)}`}>
                    {r.occupied} / {r.total} occupied
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => updateOccupied(r._id, Math.max(0, r.occupied - 1))}
                      className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded text-sm">−</button>
                    <button onClick={() => updateOccupied(r._id, Math.min(r.total, r.occupied + 1))}
                      className="w-7 h-7 bg-slate-100 hover:bg-slate-200 rounded text-sm">+</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {user?.role === "Administrator" && (
          <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <p className="text-sm font-medium text-slate-700">Add a new resource</p>
            <input placeholder="Name (e.g. General Ward Beds)" value={newResource.name}
              onChange={(e) => setNewResource({ ...newResource, name: e.target.value })} required
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
            <input placeholder="Department (e.g. General Medicine)" value={newResource.department}
              onChange={(e) => setNewResource({ ...newResource, department: e.target.value })} required
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={newResource.type} onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                className="border border-slate-300 rounded px-3 py-2 text-sm">
                <option>Bed</option>
                <option>Consulting Room</option>
                <option>Physician on Duty</option>
              </select>
              <input type="number" min={1} placeholder="Total capacity" value={newResource.total}
                onChange={(e) => setNewResource({ ...newResource, total: Number(e.target.value) })} required
                className="border border-slate-300 rounded px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2">
              Add resource
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
