// src/pages/admin/AdminDoctors.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);

  const fetchDoctors = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/doctors");
      setDoctors(res.data || []);
    } catch (err) {
      console.error("Fetch doctors error:", err);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const deleteDoctor = async (id) => {
    if (!window.confirm("Delete doctor?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/doctors/${id}`);
      fetchDoctors();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <main className="dashboard-main">
      <h1>All Doctors</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Specialty</th><th>Experience</th><th>Phone</th><th>Hospital</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(d => (
              <tr key={d._id}>
                <td>{d.name}</td>
                <td>{d.email}</td>
                <td>{d.specialty || d.specialization}</td>
                <td>{d.experience}</td>
                <td>{d.phone}</td>
                <td>{d.hospital}</td>
                <td>
                  <button onClick={() => window.location.href = `/admin/doctors/${d._id}`}>View</button>
                  <button onClick={() => deleteDoctor(d._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {doctors.length === 0 && (
              <tr><td colSpan="7">No doctors found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
