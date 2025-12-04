// src/pages/admin/AdminPatients.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

export default function AdminPatients() {
  const [patients, setPatients] = useState([]);

  const fetchPatients = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/patients");
      setPatients(res.data || []);
    } catch (err) {
      console.error("Fetch patients error:", err);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const deletePatient = async (id) => {
    if (!window.confirm("Delete patient?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/patients/${id}`);
      fetchPatients();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  return (
    <main className="dashboard-main">
      <h1>All Patients</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Age</th><th>Gender</th><th>Contact</th><th>Action</th>
            </tr>
          </thead>
          <tbody>
            {patients.map(p => (
              <tr key={p._1d}>
                <td>{p.name}</td>
                <td>{p.email}</td>
                <td>{p.age}</td>
                <td>{p.gender}</td>
                <td>{p.contact}</td>
                <td>
                  <button onClick={() => window.location.href = `/admin/patients/${p._id}`}>View</button>
                  <button onClick={() => deletePatient(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr><td colSpan="6">No patients found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
