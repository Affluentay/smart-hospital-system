import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function BookAppointment() {
  const location = useLocation();
  const navigate = useNavigate();
  const triage = location.state?.triage || null;

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotMessage, setSlotMessage] = useState("");
  const [status, setStatus] = useState({ loading: false, error: "", success: false });

  useEffect(() => {
    api.get("/staff/doctors").then(({ data }) => {
      // If we arrived from triage, pre-filter to doctors in the recommended department
      const filtered = triage
        ? data.filter((d) => d.specialisation === triage.department)
        : data;
      setDoctors(filtered.length > 0 ? filtered : data);
    });
  }, []);

  useEffect(() => {
    if (!selectedDoctor || !date) {
      setSlots([]);
      return;
    }
    api
      .get("/appointments/available-slots", { params: { doctorId: selectedDoctor, date } })
      .then(({ data }) => {
        setSlots(data.slots || []);
        setSlotMessage(data.message || (data.slots.length === 0 ? "No available slots for this date." : ""));
      });
  }, [selectedDoctor, date]);

  const handleBook = async () => {
    setStatus({ loading: true, error: "", success: false });
    try {
      const doctor = doctors.find((d) => d._id === selectedDoctor);
      await api.post("/appointments", {
        doctorId: selectedDoctor,
        department: triage?.department || doctor?.specialisation || "General Medicine",
        date,
        time: selectedSlot,
        triage: triage ? { urgency: triage.urgency, chiefComplaint: triage.chiefComplaint } : {},
      });
      setStatus({ loading: false, error: "", success: true });
    } catch (err) {
      setStatus({ loading: false, error: err.response?.data?.message || "Could not book appointment", success: false });
      // If it was a conflict, refresh slots so the now-taken one disappears
      if (err.response?.status === 409 && selectedDoctor && date) {
        const { data } = await api.get("/appointments/available-slots", { params: { doctorId: selectedDoctor, date } });
        setSlots(data.slots || []);
        setSelectedSlot("");
      }
    }
  };

  if (status.success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center max-w-sm">
          <p className="text-teal-700 text-lg font-semibold mb-2">Appointment booked</p>
          <p className="text-sm text-slate-600 mb-6">
            {date} at {selectedSlot}
          </p>
          <button onClick={() => navigate("/dashboard")} className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2">
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Book Appointment</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 py-8">
        {triage && (
          <div className="mb-4 text-sm bg-teal-50 border border-teal-200 text-teal-800 rounded px-4 py-3">
            Booking for: <strong>{triage.department}</strong> ({triage.urgency} priority) — showing matching doctors first
          </div>
        )}
        {status.error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">{status.error}</div>
        )}

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div>
            <label className="block text-sm text-slate-700 mb-1">Doctor</label>
            <select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setSelectedSlot(""); }}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
              <option value="">Select a doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>
                  Dr. {d.fullName} {d.specialisation ? `— ${d.specialisation}` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-700 mb-1">Date</label>
            <input type="date" value={date} min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => { setDate(e.target.value); setSelectedSlot(""); }}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>

          {selectedDoctor && date && (
            <div>
              <label className="block text-sm text-slate-700 mb-2">Available time slots</label>
              {slots.length === 0 ? (
                <p className="text-sm text-slate-400">{slotMessage}</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {slots.map((s) => (
                    <button key={s} onClick={() => setSelectedSlot(s)}
                      className={`text-sm rounded px-2 py-2 border ${
                        selectedSlot === s
                          ? "bg-teal-700 text-white border-teal-700"
                          : "bg-white text-slate-700 border-slate-300 hover:border-teal-600"
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            onClick={handleBook}
            disabled={!selectedSlot || status.loading}
            className="w-full bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-medium rounded px-4 py-2.5"
          >
            {status.loading ? "Booking..." : "Confirm booking"}
          </button>
        </div>
      </main>
    </div>
  );
}
