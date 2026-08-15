import mongoose from "mongoose";

// Embedded sub-document for past consultation summaries, as described
// in Section 3.6.3 — this reduces the number of queries needed to
// retrieve a complete patient profile during consultation.
const consultationSummarySchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    doctorName: String,
    notes: String,
    diagnosis: String,
  },
  { _id: false }
);

const patientSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fullName: { type: String, required: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ["Male", "Female", "Other"] },
    phoneNumber: { type: String, required: true }, // used for Termii SMS
    address: String,
    allergies: [String],
    chronicConditions: [String],
    consultationHistory: [consultationSummarySchema],
  },
  { timestamps: true }
);

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
