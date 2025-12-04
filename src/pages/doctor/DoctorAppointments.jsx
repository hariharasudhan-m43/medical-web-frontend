// src/pages/doctor/DoctorAppointments.jsx
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./DoctorPage.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faFilter,
  faDownload,
  faChevronDown,
  faEllipsisV,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

export default function DoctorAppointments() {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const doctorId = auth?.user?._id || auth?.doctorId;

  const [appointments, setAppointments] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [openMenu, setOpenMenu] = useState(null); // ⭐ for dropdown menu

  const TABS = ["all", "upcoming", "today", "completed", "cancelled"];

  // Close 3-dot menu when clicking outside
  useEffect(() => {
    const close = () => setOpenMenu(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  useEffect(() => {
    if (!doctorId) return;

    const load = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/appointments/doctor/${doctorId}`);
        setAppointments(res.data || []);
        setFiltered(res.data || []);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [doctorId]);

  const filterByTab = (tab) => {
    setActiveTab(tab);
    const now = new Date();

    if (tab === "all") return setFiltered(appointments);

    if (tab === "today") {
      return setFiltered(
        appointments.filter((a) => {
          const d = new Date(a.date);
          return d.toDateString() === now.toDateString();
        })
      );
    }

    if (tab === "upcoming") {
      return setFiltered(appointments.filter((a) => new Date(a.date) > now));
    }

    return setFiltered(
      appointments.filter(
        (a) => (a.status || "").toLowerCase() === tab.toLowerCase()
      )
    );
  };

  useEffect(() => {
    if (!search.trim()) return filterByTab(activeTab);

    setFiltered(
      appointments.filter((a) =>
        (a.patientId?.name || "").toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.put(`/appointments/${id}/status`, { status: newStatus });

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: newStatus } : item
        )
      );

      setFiltered((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: newStatus } : item
        )
      );

      setOpenMenu(null);
    } catch (err) {
      console.error("Status update error:", err);
      alert("Failed to update status. Check server or permissions.");
    }
  };

  const deleteAppt = async (id) => {
    if (!window.confirm("Delete this appointment permanently?")) return;
    try {
      await api.delete(`/appointments/${id}`);

      setFiltered((f) => f.filter((x) => x._id !== id));
      setAppointments((s) => s.filter((x) => x._id !== id));

      setOpenMenu(null);
    } catch (err) {
      console.error("Delete error:", err);
      alert(err?.response?.data?.msg || "Delete failed");
    }
  };

  if (loading) return <div className="page-loading">Loading appointments…</div>;

  return (
    <div className="dashboard-main compact">
      {/* Header */}
      <div className="dash-header compact">
        <div className="dash-title">
          <h1>Appointments</h1>
          <p className="dash-sub">Manage your clinic’s appointments.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn-ghost small"
            onClick={() => navigate("/doctor/appointments/calendar")}
          >
            Calendar View
          </button>

          <button
            className="btn-primary small"
            onClick={() => navigate("/doctor/appointments/add")}
          >
            + New Appointment
          </button>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="tabs-segment">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => filterByTab(t)}
            className={`tab-seg ${activeTab === t ? "active" : ""}`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}

        <div className="tabs-spacer" />

        <div className="action-cluster">
          <div className="search-compact">
            <FontAwesomeIcon icon={faSearch} className="fa-small" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search appointments..."
            />
            <FontAwesomeIcon icon={faChevronDown} className="chev-icon" />
          </div>

          <button className="icon-btn">
            <FontAwesomeIcon icon={faFilter} />
          </button>
          <button className="icon-btn">
            <FontAwesomeIcon icon={faDownload} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="panel compact">
        <h2 className="panel-title">All Appointments</h2>

        <table className="table compact">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Type</th>
              <th>Duration</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="7" className="ap-empty">
                  No appointments found
                </td>
              </tr>
            ) : (
              filtered.map((a) => {
                const patient = a.patientId;
                const doctor = a.doctorId;
                const status = (a.status || "Scheduled").toLowerCase();

                return (
                  <tr key={a._id}>
                    <td>
                      <div className="ap-user-info">
                        <div className="ap-avatar">
                          {(patient?.name || "?").charAt(0)}
                        </div>
                        <div className="ap-name">{patient?.name}</div>
                      </div>
                    </td>

                    <td className="ap-doctor">{doctor?.name}</td>

                    <td>
                      {new Date(a.date).toLocaleDateString()} <br />
                      <small>
                        {a.time ||
                          new Date(a.date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                      </small>
                    </td>

                    <td>
                      <span className={`ap-status-badge ${status}`}>
                        {a.status || "Scheduled"}
                      </span>
                    </td>

                    <td>{a.type || "Consultation"}</td>
                    <td>{a.duration ? `${a.duration} min` : "30 min"}</td>

                    {/* ⭐ CLICK DROPDOWN MENU */}
                    <td className="ap-actions">
                      <div
                        className="more-wrapper"
                        onClick={(e) => e.stopPropagation()}
                      >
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
                          <button
                            onClick={() =>
                              navigate(`/doctor/patients/${patient?._id}`)
                            }
                          >
                            View Profile
                          </button>

                          <button
                            onClick={() => updateStatus(a._id, "Cancelled")}
                          >
                            Cancel Appointment
                          </button>

                          <button
                            className="danger"
                            onClick={() => deleteAppt(a._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
