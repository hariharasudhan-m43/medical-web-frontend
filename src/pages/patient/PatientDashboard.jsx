// src/pages/patient/PatientDashboard.jsx
import React, { useContext, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import api from "../../api";
import { AuthContext } from "../../AuthContext";
import "./PatientDashboard.css";

export default function PatientDashboard() {
  const { auth } = useContext(AuthContext);
  const patientAuth = auth?.user;
  const patientId = patientAuth?._id;

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch patient data function
  const fetchPatient = async (id) => {
    try {
      const res = await api.get(`/patients/${id}`);
      setPatient(res.data);
    } catch (err) {
      console.error("Error loading patient:", err);
    } finally {
      setLoading(false);
    }
  };

  // Dynamic auto-update (every 10 seconds)
  useEffect(() => {
    if (!patientId) return;

    setLoading(true);
    fetchPatient(patientId);

    const interval = setInterval(() => {
      fetchPatient(patientId);
    }, 10000);

    return () => clearInterval(interval);
  }, [patientId]);

  if (loading || !patient) {
    return (
      <div className="patient-loading">
        Loading your dashboard…
      </div>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <main className="patient-main">
        <header className="dashboard-header">
          <div className="dashboard-welcome">
            <h2>Welcome, {patient.name || "Patient"}!</h2>
            <p className="dashboard-subtitle">Your personalized health dashboard</p>
          </div>

          <div className="patient-info-cards">
            {/* Personal Info */}
            <div className="info-card">
              <h3>Personal Info</h3>
              <p><strong>Email:</strong> {patient.email || "N/A"}</p>
              <p><strong>Age:</strong> {patient.age || "N/A"}</p>
              <p><strong>Gender:</strong> {patient.gender || "N/A"}</p>
              <p><strong>Contact:</strong> {patient.contact || "N/A"}</p>
            </div>

            {/* Vitals */}
            <div className="info-card">
              <h3>Vitals</h3>
              <p><strong>Weight:</strong> {patient.weight || "N/A"} kg</p>
              <p><strong>Blood Sugar:</strong> {patient.bloodSugar || "N/A"} mg/dL</p>
              <p><strong>Heart Rate:</strong> {patient.heartRate || "N/A"} bpm</p>
              <p><strong>BP:</strong> {patient.bp || "N/A"}</p>
            </div>

            {/* Medical Overview
            <div className="info-card">
              <h3>Medical Overview</h3>
              <p><strong>Diseases:</strong> {patient.diseases?.length ? patient.diseases.join(", ") : "None"}</p>
              <p><strong>Medications:</strong> {patient.medications?.length ? patient.medications.join(", ") : "None"}</p>
              <p><strong>Symptoms:</strong> {patient.symptoms || "None"}</p>
            </div> */}
          </div>
        </header>

       
      </main>
    </div>
  );
}
