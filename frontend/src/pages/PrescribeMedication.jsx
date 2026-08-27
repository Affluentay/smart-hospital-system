import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const emptyMed = () => ({ drugName: "", dosage: "", timesPerDay: 1, doseTimes: ["08:00"], durationDays: 7 });

export default function PrescribeMedication() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [existingMeds, setExistingMeds] = useState([]);
  const [medications, setMedications] = useState([emptyMed()]);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState({ saving: false, error: "", result: null });
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/patients").then(({ data }) => setPatients(data));
  }, []);

  useEffect(() => {
    if (!selectedPatient) {
      setExistingMeds([]);
      return;
    }
    api.get(`/prescriptions/patient/${selectedPatient}`).then(({ data }) => {
      const meds = data.flatMap((p) => p.medications.map((m) => m.drugName));
      setExistingMeds(meds);
    });
  }, [selectedPatient]);

  const updateMed = (index, field, value) => {
    setMedications((meds) => meds.map((m, i) => (i === index ? { ...m, [field]: value } : m)));
  };

  const updateTimesPerDay = (index, count) => {
    setMedications((meds) =>
      meds.map((m, i) => {
        if (i !== index) return m;
        const times = Array.from({ length: count }, (_, k) => m.doseTimes[k] || "08:00");
        return { ...m, timesPerDay: count, doseTimes: times };
      })
    );
  };

  const updateDoseTime = (medIndex, timeIndex, value) => {
    setMedications((meds) =>
      meds.map((m, i) => {
        if (i !== medIndex) return m;
        const times = [...m.doseTimes];
        times[timeIndex] = value;
        return { ...m, doseTimes: times };
      })
    );
  };

  const addMedication = () => setMedications((meds) => [...meds, emptyMed()]);
  const removeMedication = (index) => setMedications((meds) => meds.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ saving: true, error: "", result: null });
    try {
      const { data } = await api.post("/prescriptions", {
        patientId: selectedPatient,
        medications,
        startDate,
      });
      setStatus({ saving: false, error: "", result: data });
    } catch (err) {
      setStatus({ saving: false, error: err.response?.data?.message || "Could not save prescription", result: null });
    }
  };

  if (status.result) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="bg-white border-b border-slate-200">
          <div className="max-w-xl mx-auto px-6 py-4">
            <h1 className="text-lg font-semibold text-slate-900">Prescription Saved</h1>
          </div>
        </header>
        <main className="max-w-xl mx-auto px-6 py-8">
          {status.result.hasWarnings ? (
            <div className="bg-red-50 border border-red-300 rounded-lg p-4 mb-6">
              <p className="text-sm font-semibold text-red-800 mb-2">⚠ Drug interaction warnings detected</p>
              <div className="space-y-2">
                {status.result.warnings.map((w, i) => (
                  <div key={i} className="text-sm text-red-700">
                    <strong>Interacts with {w.withDrug}</strong> ({w.severity} severity) — {w.description}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border border-green-300 rounded-lg p-4 mb-6 text-sm text-green-800">
              No known interactions found against this patient's current medications.
            </div>
          )}
          <button onClick={() => navigate("/dashboard")} className="bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2">
            Back to dashboard
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Prescribe Medication</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 py-8">
        {status.error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">{status.error}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div>
            <label className="block text-sm text-slate-700 mb-1">Patient</label>
            <select value={selectedPatient} onChange={(e) => setSelectedPatient(e.target.value)} required
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm">
              <option value="">Select a patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>{p.fullName}</option>
              ))}
            </select>
            {existingMeds.length > 0 && (
              <p className="text-xs text-slate-500 mt-1">Currently on: {existingMeds.join(", ")}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-700 mb-1">Start date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
              className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
          </div>

          <div className="space-y-4">
            {medications.map((med, i) => (
              <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700">Medication {i + 1}</p>
                  {medications.length > 1 && (
                    <button type="button" onClick={() => removeMedication(i)} className="text-xs text-red-600">Remove</button>
                  )}
                </div>
                <input placeholder="Drug name (e.g. Warfarin)" value={med.drugName}
                  onChange={(e) => updateMed(i, "drugName", e.target.value)} required
                  className="w-full border border-slate-300 rounded px-3 py-2 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="Dosage (e.g. 500mg)" value={med.dosage}
                    onChange={(e) => updateMed(i, "dosage", e.target.value)} required
                    className="border border-slate-300 rounded px-3 py-2 text-sm" />
                  <input type="number" min={1} max={6} placeholder="Duration (days)" value={med.durationDays}
                    onChange={(e) => updateMed(i, "durationDays", Number(e.target.value))} required
                    className="border border-slate-300 rounded px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Times per day</label>
                  <select value={med.timesPerDay} onChange={(e) => updateTimesPerDay(i, Number(e.target.value))}
                    className="border border-slate-300 rounded px-3 py-2 text-sm">
                    {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {med.doseTimes.map((t, ti) => (
                    <input key={ti} type="time" value={t} onChange={(e) => updateDoseTime(i, ti, e.target.value)}
                      className="border border-slate-300 rounded px-2 py-1 text-sm" />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={addMedication} className="text-sm text-teal-700 font-medium">
            + Add another medication
          </button>

          <button type="submit" disabled={status.saving || !selectedPatient}
            className="w-full bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-sm font-medium rounded px-4 py-2.5">
            {status.saving ? "Checking interactions and saving..." : "Save prescription"}
          </button>
        </form>
      </main>
    </div>
  );
}
