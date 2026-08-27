import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function StaffProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState({ specialisation: "", phoneNumber: "" });
  const [schedule, setSchedule] = useState({}); // { Mon: {startTime, endTime, active} }
  const [status, setStatus] = useState({ loading: true, saving: false, error: "", saved: false });
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/staff/me")
      .then(({ data }) => {
        setForm({ specialisation: data.specialisation || "", phoneNumber: data.phoneNumber || "" });
        const sched = {};
        (data.consultationSchedule || []).forEach((s) => {
          sched[s.day] = { active: true, startTime: s.startTime, endTime: s.endTime };
        });
        setSchedule(sched);
      })
      .catch((err) => setStatus((s) => ({ ...s, error: err.response?.data?.message || "Could not load profile" })))
      .finally(() => setStatus((s) => ({ ...s, loading: false })));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleDay = (day) => {
    setSchedule((s) => ({
      ...s,
      [day]: s[day]?.active
        ? { ...s[day], active: false }
        : { active: true, startTime: s[day]?.startTime || "09:00", endTime: s[day]?.endTime || "15:00" },
    }));
  };

  const handleTimeChange = (day, field, value) => {
    setSchedule((s) => ({ ...s, [day]: { ...s[day], [field]: value } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus((s) => ({ ...s, saving: true, error: "", saved: false }));
    try {
      const consultationSchedule = Object.entries(schedule)
        .filter(([, v]) => v.active)
        .map(([day, v]) => ({ day, startTime: v.startTime, endTime: v.endTime }));
      await api.put("/staff/me", { ...form, consultationSchedule });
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
          <h1 className="text-lg font-semibold text-slate-900">My Staff Profile</h1>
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
          <div>
            <label className="block text-sm text-slate-700 mb-1">Role</label>
            <input value={user?.role || ""} disabled
              className="w-full border border-slate-200 bg-slate-100 rounded px-3 py-2 text-sm text-slate-500" />
          </div>
          {user?.role === "Doctor" && (
            <div>
              <label className="block text-sm text-slate-700 mb-1">Specialisation</label>
              <input name="specialisation" value={form.specialisation} onChange={handleChange}
                placeholder="e.g. Paediatrics"
                className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
            </div>
          )}
          <div>
            <label className="block text-sm text-slate-700 mb-1">Phone number</label>
            <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>

          {user?.role === "Doctor" && (
            <div>
              <label className="block text-sm text-slate-700 mb-2">Weekly consultation schedule</label>
              <p className="text-xs text-slate-400 mb-3">
                Tick the days you consult, and set your hours. Patients can only book appointments within these slots.
              </p>
              <div className="space-y-2">
                {DAYS.map((day) => (
                  <div key={day} className="flex items-center gap-3">
                    <label className="flex items-center gap-2 w-20 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={!!schedule[day]?.active}
                        onChange={() => toggleDay(day)}
                      />
                      {day}
                    </label>
                    {schedule[day]?.active && (
                      <>
                        <input
                          type="time"
                          value={schedule[day]?.startTime || "09:00"}
                          onChange={(e) => handleTimeChange(day, "startTime", e.target.value)}
                          className="border border-slate-300 rounded px-2 py-1 text-sm"
                        />
                        <span className="text-slate-400 text-sm">to</span>
                        <input
                          type="time"
                          value={schedule[day]?.endTime || "15:00"}
                          onChange={(e) => handleTimeChange(day, "endTime", e.target.value)}
                          className="border border-slate-300 rounded px-2 py-1 text-sm"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <button type="submit" disabled={status.saving}
            className="bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white text-sm font-medium rounded px-4 py-2">
            {status.saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </main>
    </div>
  );
}
