// src/pages/patient/MyAppointments.jsx
import React, { useEffect, useState, useContext } from "react";
import api from "../../api";
import { AuthContext } from "../../AuthContext";
import "./PatientAppointment.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsisV } from "@fortawesome/free-solid-svg-icons";

export default function MyAppointments() {
  const { auth } = useContext(AuthContext);
  const patientId = auth?.patientId || auth?.user?._id;

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openMenu, setOpenMenu] = useState(null);

  useEffect(() => {
    const close = () => setOpenMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  const load = async () => {
    try {
      const res = await api.get(`/appointments/patient/${patientId}`);
      setAppointments(res.data || []);
    } catch (err) {
      console.error("Failed to load appointments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!patientId) return;
    load();
  }, [patientId]);

  const cancelAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await api.put(`/appointments/${id}/status`, { status: "Cancelled" });
      load();
      setOpenMenu(null);
    } catch {
      alert("Failed to cancel");
    }
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm("Delete appointment permanently?")) return;
    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((p) => p.filter((x) => x._id !== id));
      setOpenMenu(null);
    } catch (err) {
      console.error("Delete failed", err);
      alert("Failed to delete appointment");
    }
  };

  const statusColor = (s) =>
    ({
      Scheduled: "scheduled",
      Completed: "completed",
      Cancelled: "cancelled",
      Pending: "pending",
    }[s] || "pending");

  if (loading) return <div className="patient-loading">Loading…</div>;

  return (
    <main className="dashboard-main compact">
      <div className="dash-header compact">
        <div className="dash-title">
          <h1>My Appointments</h1>
          <p className="dash-sub">View & manage your appointments.</p>
        </div>
      </div>

      <div className="panel compact">
        <table className="table compact">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Date</th>
              <th>Type</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {appointments.length === 0 && (
              <tr>
                <td colSpan="5" className="ap-empty">
                  No appointments yet
                </td>
              </tr>
            )}

            {appointments.map((a) => (
              <tr key={a._id}>
                <td className="ap-user-info">
                  <div className="ap-avatar">
                    {(a.doctorId?.name || "?").charAt(0)}
                  </div>
                  <span className="ap-name">{a.doctorId?.name}</span>
                </td>

                <td className="ap-datetime">
                  {new Date(a.date).toLocaleDateString()}
                  <br />
                  <small>{a.time}</small>
                </td>

                <td>{a.type}</td>

                <td>
                  <span className={`ap-status-badge ${statusColor(a.status)}`}>
                    {a.status}
                  </span>
                </td>

                <td className="ap-actions">
                  <div className="more-wrapper" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="more-btn"
                      onClick={() =>
                        setOpenMenu(openMenu === a._id ? null : a._id)
                      }
                    >
                      <FontAwesomeIcon icon={faEllipsisV} />
                    </button>

                    <div
                      className={`more-panel ${
                        openMenu === a._id ? "open" : ""
                      }`}
                    >
                      {a.status !== "Cancelled" && (
                        <button onClick={() => cancelAppointment(a._id)}>
                          Cancel Appointment
                        </button>
                      )}

                      <button
                        className="danger"
                        onClick={() => deleteAppointment(a._id)}
                      >
                        Delete Appointment
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
