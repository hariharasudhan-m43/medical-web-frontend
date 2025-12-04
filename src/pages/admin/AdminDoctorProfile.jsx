import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api";
import "./AdminProfile.css";

export default function AdminDoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/admin/doctors/${id}`);
        setDoctor(res.data.doctor);
        setAppointments(res.data.appointments);
      } catch (err) {
        console.error("Doctor profile error:", err);
      }
    };
    load();
  }, [id]);

  if (!doctor) return <div className="loading">Loading doctor profile...</div>;

  return (
    <main className="dashboard-main">
      <h1>Doctor Profile</h1>

      <div className="profile-card">
        <h2>{doctor.name}</h2>
        <p><strong>Email:</strong> {doctor.email}</p>
        <p><strong>Specialty:</strong> {doctor.specialty || doctor.specialization}</p>
        <p><strong>Experience:</strong> {doctor.experience} years</p>
        <p><strong>Phone:</strong> {doctor.phone}</p>
        <p><strong>Hospital:</strong> {doctor.hospital}</p>
      </div>

      <h2 className="section-title">Appointments</h2>
      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <table className="profile-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Date</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a._id}>
                <td>{a.patientId?.name || "Unknown"}</td>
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
