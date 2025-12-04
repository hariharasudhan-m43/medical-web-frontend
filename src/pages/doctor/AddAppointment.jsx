// src/pages/doctor/AddAppointment.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./DoctorPage.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

export default function AddAppointment() {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();

  const doctorId = auth?.user?._id || auth?.doctorId || "";

  const [patients, setPatients] = useState([]);
  const [searchText, setSearchText] = useState("");

  const [form, setForm] = useState({
    patientId: "",
    type: "Consultation",
    date: "",
    time: "",
    duration: 30,
    reason: "",
    status: "Scheduled",
    notes: "",
  });

  // Load patients once
  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/patients");
        setPatients(res.data || []);
      } catch (err) {
        console.error("Load patients error:", err);
      }
    };
    load();
  }, []);

  const update = (field, val) => {
    setForm((s) => ({ ...s, [field]: val }));
  };

  const filteredPatients = patients.filter((p) =>
    p.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!form.patientId) return alert("Select a patient.");
    if (!form.date) return alert("Select a date.");
    if (!form.time) return alert("Select a time.");

    // Combine into a real ISO datetime string
    const combined = new Date(`${form.date}T${form.time}:00`);
    if (isNaN(combined.getTime())) return alert("Invalid date/time.");

    try {
      const payload = {
        doctorId,
        patientId: form.patientId,
        date: combined.toISOString(),
        time: form.time,
        type: form.type,
        reason: form.reason,
        duration: Number(form.duration),
        status: form.status,
        notes: form.notes,
      };

      const res = await api.post("/appointments", payload);

      if (res?.data) {
        alert("Appointment created successfully");
        navigate("/doctor/appointments");
      }
    } catch (err) {
      console.error("Create error:", err);
      alert(err?.response?.data?.msg || "Failed to create appointment");
    }
  };

  return (
    <div className="dashboard-main compact">
      {/* HEADER */}
      <div className="dash-header compact">
        <div className="dash-title">
          <h1>Add Appointment</h1>
          <p className="dash-sub">Schedule a new appointment for a patient.</p>
        </div>
      </div>

      {/* MAIN LAYOUT SPLIT */}
      <div className="add-ap-container">
        {/* LEFT SIDE — Appointment Details */}
        <div className="add-ap-left panel compact">
          <h2 className="panel-title">Appointment Details</h2>
          <p className="section-sub">Enter appointment information.</p>

          {/* Appointment Type */}
          <label className="ap-input-label">Appointment Type</label>
          <div className="ap-select-box">
            <select
              value={form.type}
              onChange={(e) => update("type", e.target.value)}
            >
              <option value="Consultation">Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Check-up">Check-up</option>
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

          {/* Date */}
          <label className="ap-input-label">Date</label>
          <input
            type="date"
            className="ap-input"
            value={form.date}
            onChange={(e) => update("date", e.target.value)}
          />

          {/* Time */}
          <label className="ap-input-label">Time</label>
          <input
            type="time"
            className="ap-input"
            value={form.time}
            onChange={(e) => update("time", e.target.value)}
          />

          {/* Duration */}
          <label className="ap-input-label">Duration (minutes)</label>
          <div className="ap-select-box">
            <select
              value={form.duration}
              onChange={(e) => update("duration", e.target.value)}
            >
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={45}>45</option>
              <option value={60}>60</option>
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

          {/* Reason */}
          <label className="ap-input-label">Reason for Visit</label>
          <textarea
            rows="3"
            className="ap-textarea"
            value={form.reason}
            onChange={(e) => update("reason", e.target.value)}
          />

          {/* Status */}
          <h3 className="sub-title">Status</h3>
          <div className="radio-col">
            <label>
              <input
                type="radio"
                name="status"
                checked={form.status === "Scheduled"}
                onChange={() => update("status", "Scheduled")}
              />
              Scheduled
            </label>

            <label>
              <input
                type="radio"
                name="status"
                checked={form.status === "Tentative"}
                onChange={() => update("status", "Tentative")}
              />
              Tentative
            </label>

            <label>
              <input
                type="radio"
                name="status"
                checked={form.status === "Waitlist"}
                onChange={() => update("status", "Waitlist")}
              />
              Waitlist
            </label>
          </div>

          {/* Notes */}
          <label className="ap-input-label">Notes</label>
          <textarea
            rows="3"
            className="ap-textarea"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
          />

          {/* Footer buttons */}
          <div className="ap-footer-row">
            <button className="btn-ghost small" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button className="btn-primary small" onClick={handleSubmit}>
              Schedule Appointment
            </button>
          </div>
        </div>

        {/* RIGHT SIDE — Select Patient */}
        <div className="add-ap-right panel compact">
          <h2 className="panel-title">Select Patient</h2>
          <p className="section-sub">Search or choose an existing patient.</p>

          {/* Search bar */}
          <div className="search-compact w100">
            <FontAwesomeIcon icon={faSearch} className="fa-small" />
            <input
              placeholder="Search patient..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          {/* Patient list dropdown */}
          <div className="ap-select-box mt">
            <select
              value={form.patientId}
              onChange={(e) => update("patientId", e.target.value)}
            >
              <option value="">Select patient</option>
              {filteredPatients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

        
        </div>
      </div>
    </div>
  );
}
