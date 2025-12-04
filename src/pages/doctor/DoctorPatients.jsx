// src/pages/doctor/DoctorPatients.jsx
import React, { useContext, useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./DoctorPage.css";

export default function DoctorPatients() {
  const { auth } = useContext(AuthContext);
  const doctorId = auth?.user?._id || auth?.doctorId || null;

  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!doctorId) {
      setError("Doctor ID not found");
      setLoading(false);
      return;
    }
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api.get(`/doctors/patients/${doctorId}`);
        if (cancelled) return;
        setPatients(res.data || []);
      } catch (err) {
        console.error("Error fetching patients:", err);
        setError("Failed to load patients");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => (cancelled = true);
  }, [doctorId]);

  if (loading) return <div className="page-loading">Loading patients...</div>;
  if (error) return <div className="page-error">{error}</div>;

  return (
    <div className="dashboard-container">
      <main className="dashboard-main">
        <h1>Patients</h1>
        {patients.length === 0 ? (
          <p className="empty">No patients found</p>
        ) : (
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
              {patients.map((p, idx) => (
                <tr key={p._id || idx}>
                  <td>{idx + 1}</td>
                  <td>{p.name}</td>
                  <td>{p.age ?? "-"}</td>
                  <td>{p.gender ?? "-"}</td>
                  <td>{p.email ?? "-"}</td>
                  <td>{p.contact ?? "-"}</td> {/* NEW */}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
