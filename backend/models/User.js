import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Administrator", "Doctor", "Nurse", "Receptionist", "Patient"],
      required: true,
      default: "Patient",
    },
    // Reference to the Patients collection profile, if this user is a patient.
    // Doctor/Nurse/Receptionist profile linkage can be added the same way
    // once the Staff collection is built out in Sprint 2.
    patientProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
