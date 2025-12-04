// src/pages/doctor/DoctorDashboard.jsx
import React, { useState, useEffect, useContext } from "react";
import Sidebar from "../../components/Sidebar";
import { AuthContext } from "../../AuthContext";
import axios from "axios";
import "./DoctorDashboard.css";

export default function DoctorDashboard() {
  const { auth } = useContext(AuthContext);
  const doctorId = auth?.user?._id || auth?.doctorId || null;

  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({ totalAppointments: 0, upcomingAppointments: 0, totalPatients: 0 });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!doctorId) {
      setError("Doctor ID not found. Please login again.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [appointmentsRes, patientsRes, dashboardRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/doctors/appointments/${doctorId}`),
          axios.get(`http://localhost:5000/api/doctors/patients/${doctorId}`),
          axios.get(`http://localhost:5000/api/doctors/dashboard/${doctorId}`)
        ]);

        setAppointments(appointmentsRes.data || []);
        setPatients(patientsRes.data || []);
        setStats(dashboardRes.data || { totalAppointments: 0, upcomingAppointments: 0, totalPatients: 0 });

        setLoading(false);
      } catch (err) {
        console.error("Error fetching doctor dashboard:", err);
        setError("Failed to load doctor dashboard");
        setLoading(false);
      }
    };

    loadData();
  }, [doctorId]);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="loading error">{error}</div>;

  return (
    <div className="dashboard-container">
      <main className="dashboard-main">
        <h1>Welcome Dr. {auth?.user?.name || "User"}</h1>

        {/* DASHBOARD STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Appointments</h3>
            <p>{stats.totalAppointments}</p>
          </div>
          <div className="stat-card">
            <h3>Upcoming Appointments</h3>
            <p>{stats.upcomingAppointments}</p>
          </div>
          <div className="stat-card">
            <h3>Total Patients</h3>
            <p>{stats.totalPatients}</p>
          </div>
        </div>

        {/* APPOINTMENTS */}
        <section>
          <h2>Upcoming Appointments</h2>
          {appointments.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a, index) => (
                  <tr key={a._id}>
                    <td>{index + 1}</td>
                    <td>{a.patient?.name}</td>
                    <td>{new Date(a.date).toLocaleString()}</td>
                    <td>{a.status || "Pending"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No appointments found.</p>
          )}
        </section>

        {/* PATIENTS */}
        <section>
          <h2>Assigned Patients</h2>
          {patients.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Email</th>
                  <th>Contact</th> {/* NEW */}
                </tr>
              </thead>
              <tbody>
                {patients.map((p, index) => (
                  <tr key={p._id}>
                    <td>{index + 1}</td>
                    <td>{p.name}</td>
                    <td>{p.age ?? "-"}</td>
                    <td>{p.gender ?? "-"}</td>
                    <td>{p.email ?? "-"}</td>
                    <td>{p.contact ?? "-"}</td> {/* NEW */}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No patients assigned.</p>
          )}
        </section>
      </main>
    </div>
  );
}
