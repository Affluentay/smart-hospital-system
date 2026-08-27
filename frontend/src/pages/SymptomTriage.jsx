import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function SymptomTriage() {
  const [step, setStep] = useState(1);
  const [complaints, setComplaints] = useState([]);
  const [chiefComplaint, setChiefComplaint] = useState("");
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/triage/complaints").then(({ data }) => setComplaints(data));
  }, []);

  const selectComplaint = async (code) => {
    setChiefComplaint(code);
    setLoading(true);
    const { data } = await api.get(`/triage/follow-up/${code}`);
    setFollowUpQuestion(data.question);
    setStep(2);
    setLoading(false);
  };

  const answerFollowUp = async (answer) => {
    setLoading(true);
    const { data } = await api.post("/triage/assess", { chiefComplaint, followUpAnswer: answer });
    setResult(data);
    setStep(3);
    setLoading(false);
  };

  const proceedToBooking = () => {
    navigate("/book-appointment", { state: { triage: result } });
  };

  const urgencyColor = {
    Emergency: "bg-red-100 text-red-800 border-red-300",
    Urgent: "bg-amber-100 text-amber-800 border-amber-300",
    Routine: "bg-teal-100 text-teal-800 border-teal-300",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Symptom Triage</h1>
          <button onClick={() => navigate("/dashboard")} className="text-sm text-teal-700 font-medium">
            &larr; Back to dashboard
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 py-8">
        {result?.urgency === "Emergency" && step === 3 && (
          <div className="mb-4 text-sm text-red-800 bg-red-50 border border-red-300 rounded px-4 py-3 font-medium">
            This looks like it may be a medical emergency. Please go directly to this hospital's
            Emergency Department now, or call for emergency assistance — do not wait for a booked appointment.
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          {step === 1 && (
            <>
              <p className="text-sm text-slate-500 mb-4">Step 1 of 2 — What best describes your main symptom?</p>
              <div className="space-y-2">
                {complaints.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => selectComplaint(c.code)}
                    disabled={loading}
                    className="w-full text-left px-4 py-3 border border-slate-200 rounded hover:border-teal-600 hover:bg-teal-50 text-sm text-slate-800"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-slate-500 mb-4">Step 2 of 2</p>
              <p className="text-base text-slate-900 font-medium mb-5">{followUpQuestion}</p>
              <div className="flex gap-3">
                <button onClick={() => answerFollowUp("yes")} disabled={loading}
                  className="flex-1 bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2.5">
                  Yes
                </button>
                <button onClick={() => answerFollowUp("no")} disabled={loading}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium rounded px-4 py-2.5">
                  No
                </button>
              </div>
            </>
          )}

          {step === 3 && result && (
            <>
              <p className="text-sm text-slate-500 mb-3">Assessment complete</p>
              <div className={`border rounded-lg p-4 mb-5 ${urgencyColor[result.urgency]}`}>
                <p className="text-xs font-medium uppercase tracking-wide mb-1">Urgency level</p>
                <p className="text-lg font-semibold">{result.urgency}</p>
              </div>
              <p className="text-sm text-slate-700 mb-1">Recommended department:</p>
              <p className="text-base font-medium text-slate-900 mb-6">{result.department}</p>

              {result.urgency === "Emergency" ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700">
                  Emergency cases are seen on a walk-in basis and do not require a booked slot.
                  Please proceed directly to this hospital's <strong>Emergency Department</strong> now —
                  there is no need to book an appointment first.
                </div>
              ) : (
                <button onClick={proceedToBooking}
                  className="w-full bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium rounded px-4 py-2.5">
                  Proceed to book an appointment
                </button>
              )}
            </>
          )}
        </div>

        <p className="text-xs text-slate-400 mt-4">
          This is a rule-based assessment tool and does not replace professional medical advice.
        </p>
      </main>
    </div>
  );
}
