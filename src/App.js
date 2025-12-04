// src/App.js
import React, { useContext } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import Sidebar from "./components/Sidebar";

// LOGIN
import LoginPage from "./pages/LoginPage";

// ADMIN
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDoctorProfile from "./pages/admin/AdminDoctorProfile";
import AdminPatientProfile from "./pages/admin/AdminPatientProfile";
import AdminDoctors from "./pages/admin/AdminDoctors";
import AdminPatients from "./pages/admin/AdminPatients";

// DOCTOR
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import DoctorPatients from "./pages/doctor/DoctorPatients";
import AddAppointment from "./pages/doctor/AddAppointment";
import CalendarView from "./pages/doctor/CalendarView";
import DoctorChatPage from "./pages/doctor/Chat";

// PATIENT
import PatientDashboard from "./pages/patient/PatientDashboard";
import PatientProfile from "./pages/patient/PatientProfile";
import PatientHealthPredict from "./pages/patient/PatientHealthPredict";
import PatientAppointment from "./pages/patient/PatientAppointment";
import MyAppointments from "./pages/patient/MyAppointments";
import PatientCalendar from "./pages/patient/PatientCalendar";
import PatientChatbot from "./pages/patient/PatientChatbot";
import PatientChatPage from "./pages/patient/Chat";

export default function App() {
  const { auth } = useContext(AuthContext);

  const ProtectedRoute = ({ role, children }) => {
    if (!auth?.token) return <Navigate to="/login" />;
    if (role && auth.role !== role) return <Navigate to="/login" />;
    return children;
  };

  // Layout wrappers
  const AdminLayout = () => (
    <div className="dashboard-container">
      <Sidebar />
      <Outlet />
    </div>
  );

  const DoctorLayout = () => (
    <div className="dashboard-container">
      <Sidebar />
      <Outlet />
    </div>
  );

  const PatientLayout = () => (
    <div className="dashboard-container">
      <Sidebar />
      <Outlet />
    </div>
  );

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* ADMIN */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute role="Admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="doctors/:id" element={<AdminDoctorProfile />} />
        <Route path="patients/:id" element={<AdminPatientProfile />} />
      </Route>

      {/* DOCTOR */}
      <Route
        path="/doctor/*"
        element={
          <ProtectedRoute role="Doctor">
            <DoctorLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DoctorDashboard />} />
        <Route path="profile" element={<DoctorProfile />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="appointments/add" element={<AddAppointment />} />
        <Route path="appointments/calendar" element={<CalendarView />} />
        <Route path="patients" element={<DoctorPatients />} />

        {/* CHAT */}
        <Route path="chat" element={<DoctorChatPage />} />
      </Route>

      {/* PATIENT */}
      <Route
        path="/patient/*"
        element={
          <ProtectedRoute role="Patient">
            <PatientLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<PatientDashboard />} />
        <Route path="profile" element={<PatientProfile />} />
        <Route path="predict" element={<PatientHealthPredict />} />
        <Route path="appointment" element={<PatientAppointment />} />

        {/* all appointments */}
        <Route path="appointments" element={<MyAppointments />} />
        <Route path="appointments/calendar" element={<PatientCalendar />} />

        {/* Chat */}
        <Route path="chat" element={<PatientChatPage />} />

        {/* chatbot */}
        <Route path="chatbot" element={<PatientChatbot />} />
      </Route>

      {/* DEFAULT REDIRECT */}
      <Route
        path="*"
        element={
          auth?.token
            ? auth.role === "Admin"
              ? <Navigate to="/admin" />
              : auth.role === "Doctor"
                ? <Navigate to="/doctor" />
                : <Navigate to="/patient" />
            : <Navigate to="/login" />
        }
      />
    </Routes>
  );
}
