import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import OfflineBanner from "./components/OfflineBanner";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import PatientProfile from "./pages/PatientProfile";
import StaffProfile from "./pages/StaffProfile";
import PatientDirectory from "./pages/PatientDirectory";
import AdminStaffManagement from "./pages/AdminStaffManagement";
import SymptomTriage from "./pages/SymptomTriage";
import BookAppointment from "./pages/BookAppointment";
import MyAppointments from "./pages/MyAppointments";
import AppointmentCalendar from "./pages/AppointmentCalendar";
import PrescribeMedication from "./pages/PrescribeMedication";
import MyPrescriptions from "./pages/MyPrescriptions";
import ResourceTracker from "./pages/ResourceTracker";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <OfflineBanner />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/patient-profile" element={<ProtectedRoute><PatientProfile /></ProtectedRoute>} />
          <Route path="/staff-profile" element={<ProtectedRoute><StaffProfile /></ProtectedRoute>} />
          <Route path="/patients" element={<ProtectedRoute><PatientDirectory /></ProtectedRoute>} />
          <Route path="/admin/staff" element={<ProtectedRoute><AdminStaffManagement /></ProtectedRoute>} />
          <Route path="/triage" element={<ProtectedRoute><SymptomTriage /></ProtectedRoute>} />
          <Route path="/book-appointment" element={<ProtectedRoute><BookAppointment /></ProtectedRoute>} />
          <Route path="/my-appointments" element={<ProtectedRoute><MyAppointments /></ProtectedRoute>} />
          <Route path="/appointments-calendar" element={<ProtectedRoute><AppointmentCalendar /></ProtectedRoute>} />
          <Route path="/prescribe" element={<ProtectedRoute><PrescribeMedication /></ProtectedRoute>} />
          <Route path="/my-prescriptions" element={<ProtectedRoute><MyPrescriptions /></ProtectedRoute>} />
          <Route path="/resources" element={<ProtectedRoute><ResourceTracker /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
