import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function PatientProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    dateOfBirth: "",
    gender: "",
    phoneNumber: "",
    address: "",
    allergies: "",
    chronicConditions: "",
  });
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", saved: false });
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/patients/me")
      .then(({ data }) => {
        setProfile(data);
        setForm({
          dateOfBirth: data.dateOfBirth ? data.dateOfBirth.slice(0, 10) : "",
          gender: data.gender || "",
          phoneNumber: data.phoneNumber || "",
          address: data.address || "",
          allergies: (data.allergies || []).join(", "),
          chronicConditions: (data.chronicConditions || []).join(", "),
        });
      })
      .catch((err) => setStatus((s) => ({ ...s, error: err.response?.data?.message || "Could not load profile" })))
      .finally(() => setStatus((s) => ({ ...s, loading: false })));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus((s) => ({ ...s, saving: true, error: "", saved: false }));
    try {
      const payload = {
        ...form,
        allergies: form.allergies.split(",").map((s) => s.trim()).filter(Boolean),
        chronicConditions: form.chronicConditions.split(",").map((s) => s.trim()).filter(Boolean),
      };
      const { data } = await api.put("/patients/me", payload);
      setProfile(data);
      setStatus((s) => ({ ...s, saving: false, saved: true }));
    } catch (err) {
      setStatus((s) => ({ ...s, saving: false, error: err.response?.data?.message || "Could not save profile" }));
    }
  };

  if (status.loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Loading your profile...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">My Medical Profile</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-8">
        {status.error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">{status.error}</div>
        )}
        {status.saved && (
          <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">Profile updated.</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-700 mb-1">Date of birth</label>
              <input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm text-slate-700 mb-1">Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange}
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Phone number (used for SMS reminders)</label>
            <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Address</label>
            <input name="address" value={form.address} onChange={handleChange}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Allergies (comma-separated)</label>
            <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Chronic conditions (comma-separated)</label>
            <input name="chronicConditions" value={form.chronicConditions} onChange={handleChange} placeholder="e.g. Hypertension, Diabetes"
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>
          <button type="submit" disabled={status.saving}
            className="bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium rounded px-4 py-2">
            {status.saving ? "Saving..." : "Save changes"}
          </button>
        </form>

        {profile?.consultationHistory?.length > 0 && (
          <div className="mt-6 bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="font-medium text-slate-900 mb-3">Consultation History</h2>
            <div className="space-y-3">
              {profile.consultationHistory.map((c, i) => (
                <div key={i} className="border-l-2 border-teal-600 pl-3">
                  <p className="text-sm text-slate-500">{new Date(c.date).toLocaleDateString()} — Dr. {c.doctorName}</p>
                  <p className="text-sm text-slate-800">{c.diagnosis}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
