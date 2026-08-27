import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function PatientDirectory() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = (q = "") => {
    setLoading(true);
    api
      .get("/patients", { params: q ? { search: q } : {} })
      .then(({ data }) => setPatients(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Patient Directory</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8">
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient by name..."
            className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
          />
          <button type="submit" className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2">
            Search
          </button>
        </form>

        {loading ? (
          <p className="text-sm text-slate-500">Loading patients...</p>
        ) : patients.length === 0 ? (
          <p className="text-sm text-slate-500">No patients found.</p>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100">
            {patients.map((p) => (
              <div key={p._id} className="px-4 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-900">{p.fullName}</p>
                  <p className="text-xs text-slate-500">{p.phoneNumber || "No phone on file"}</p>
                </div>
                <span className="text-xs text-slate-400">{(p.allergies || []).length} allergies noted</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
