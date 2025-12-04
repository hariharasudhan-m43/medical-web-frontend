import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api";
import "./AdminProfile.css";

export default function AdminPatientProfile() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/admin/patients/${id}`);
        setPatient(res.data.patient);
        setAppointments(res.data.appointments);
      } catch (err) {
        console.error("Patient profile error:", err);
      }
    };
    load();
  }, [id]);

  if (!patient) return <div className="loading">Loading patient profile...</div>;

  return (
    <main className="dashboard-main">
      <h1>Patient Profile</h1>

      <div className="profile-card">
        <h2>{patient.name}</h2>
        <p><strong>Email:</strong> {patient.email}</p>
        <p><strong>Age:</strong> {patient.age}</p>
        <p><strong>Gender:</strong> {patient.gender}</p>
        <p><strong>Contact:</strong> {patient.contact}</p>
      </div>

      <h2 className="section-title">Appointment History</h2>
      {appointments.length === 0 ? (
        <p>No appointments available.</p>
      ) : (
        <table className="profile-table">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Date</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a._id}>
                <td>{a.doctorId?.name}</td>
                <td>{new Date(a.date).toLocaleString()}</td>
                <td>{a.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
