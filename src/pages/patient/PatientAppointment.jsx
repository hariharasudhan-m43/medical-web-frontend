// PatientAppointment.jsx
import React, { useEffect, useState, useContext } from "react";
import api from "../../api";
import { AuthContext } from "../../AuthContext";
import "./PatientAppointment.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

/*
  Patient Appointment page
  - Matches Doctor AddAppointment theme (two-column layout)
  - Fields: type, date, time, duration, reason, status, notes
  - Doctor selector + slot loader (reuses /doctors/:id/slots)
  - Submits to POST /appointments (server will use req.user.id as patientId)
  - After creation, pushes new appt to history and navigates back if desired
*/

export default function PatientAppointment() {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const patientId = auth?.user?._id || null;

  const [doctors, setDoctors] = useState([]);
  const [patients] = useState([]); // not used here; patient is auth.user
  const [slots, setSlots] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const minDate = now.toISOString().slice(0, 10);
  const maxDateObj = new Date(now.getFullYear() + 1, 11, 31);
  const maxDate = maxDateObj.toISOString().slice(0, 10);

  const [searchDoctorText, setSearchDoctorText] = useState("");

  const [form, setForm] = useState({
    doctorId: "",
    type: "Consultation",
    date: "",
    time: "",
    duration: 30,
    reason: "",
    status: "Scheduled",
    notes: "",
    slot: "", // chosen slot ISO when using slots
  });

  // Load doctors + history
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const [dRes, hRes] = await Promise.all([
          api.get("/doctors"),
          api.get("/appointments/history"),
        ]);
        if (cancelled) return;
        setDoctors(dRes.data || []);
        // history might be an array of appointments
        setHistory(hRes.data || []);
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => (cancelled = true);
  }, [patientId]);

  // Load slots when doctorId or date changes
  useEffect(() => {
    const loadSlots = async () => {
      setSlots([]);
      setForm((p) => ({ ...p, slot: "" }));
      if (!form.doctorId || !form.date) return;

      // client-side year validation (current or next)
      const selected = new Date(form.date);
      const curYr = now.getFullYear();
      if (selected.getFullYear() < curYr || selected.getFullYear() > curYr + 1) {
        alert("Date must be in the current year or next year");
        setForm((p) => ({ ...p, date: "" }));
        return;
      }

      try {
        const r = await api.get(`/doctors/${form.doctorId}/slots`, {
          params: { date: form.date },
        });
        setSlots(r.data.slots || []);
      } catch (err) {
        console.error("Failed to load slots", err);
      }
    };

    loadSlots();
  }, [form.doctorId, form.date]);

  const update = (field, val) => setForm((s) => ({ ...s, [field]: val }));

  // Slot select - toggles selection; when selected keep only that slot in UI
  const handleSelectSlot = (s) => {
    if (!s.available) return;
    if (form.slot === s.start) {
      // deselect -> re-fetch to restore list
      setForm((p) => ({ ...p, slot: "" }));
      (async () => {
        try {
          const r = await api.get(`/doctors/${form.doctorId}/slots`, {
            params: { date: form.date },
          });
          setSlots(r.data.slots || []);
        } catch (err) {
          console.error("Failed to reload slots", err);
        }
      })();
      return;
    }
    setForm((p) => ({ ...p, slot: s.start, time: s.label }));
    setSlots([s]);
  };

  const submit = async () => {
    // Validation
    if (!form.doctorId) return alert("Please choose a doctor.");
    if (!form.date) return alert("Please choose a date.");
    // If using explicit slot, use that; otherwise require time input
    const dateToSend = form.slot || (form.date && form.time ? new Date(`${form.date}T${form.time}:00`).toISOString() : null);
    if (!dateToSend) return alert("Please choose a time (or pick a slot).");

    // Prevent past booking
    if (new Date(dateToSend).getTime() < Date.now()) return alert("Cannot book a past time.");

    try {
      const payload = {
        doctorId: form.doctorId,
        date: dateToSend,
        time: form.time || "", // time label or empty
        reason: form.reason,
        type: form.type,
        duration: Number(form.duration),
        status: form.status,
        notes: form.notes,
        // intentionally NOT sending patientId — backend uses req.user.id
      };

      const res = await api.post("/appointments", payload);
      // server often returns { appointment: populated } or appointment doc
      const created = res?.data?.appointment || res?.data;
      if (created) {
        setHistory((h) => [created, ...h]);
      }
      alert("Appointment booked successfully");
      // Reset form
      setForm({
        doctorId: "",
        type: "Consultation",
        date: "",
        time: "",
        duration: 30,
        reason: "",
        status: "Scheduled",
        notes: "",
        slot: "",
      });
      setSlots([]);
      navigate("/patient/appointment"); // remain or go to history — stays on same route
    } catch (err) {
      console.error("Booking error:", err);
      const msg = err?.response?.data?.msg || err?.response?.data?.message || "Booking failed";
      alert(msg);
    }
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    try {
      await api.delete(`/appointments/${id}`);
      setHistory((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed");
    }
  };

  const filteredDoctors = doctors.filter((d) =>
    d.name.toLowerCase().includes(searchDoctorText.toLowerCase())
  );

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div className="dashboard-main compact patient-add-appointment">
      <div className="dash-header compact">
        <div className="dash-title">
          <h1>Book Appointment</h1>
          <p className="dash-sub">Schedule a consultation with a doctor — styled like the doctor's Add Appointment page.</p>
        </div>
      </div>

      <div className="add-ap-container">
        {/* LEFT: Appointment Details */}
        <div className="add-ap-left panel compact">
          <h2 className="panel-title">Appointment Details</h2>
          <p className="section-sub">Enter the appointment details below.</p>

          <label className="ap-input-label">Appointment Type</label>
          <div className="ap-select-box">
            <select value={form.type} onChange={(e) => update("type", e.target.value)}>
              <option value="Consultation">Consultation</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Check-up">Check-up</option>
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

          <label className="ap-input-label">Doctor</label>
          <div className="ap-select-box">
            <select value={form.doctorId} onChange={(e) => update("doctorId", e.target.value)}>
              <option value="">Select doctor</option>
              {filteredDoctors.map((d) => (
                <option key={d._id} value={d._id}>{d.name} — {d.specialty || d.specialization || "General"}</option>
              ))}
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

          <label className="ap-input-label">Date</label>
          <input type="date" className="ap-input" value={form.date} onChange={(e) => update("date", e.target.value)} min={minDate} max={maxDate} />

          <label className="ap-input-label">Time (or pick slot)</label>
          <input type="time" className="ap-input" value={form.time} onChange={(e) => update("time", e.target.value)} />

          <label className="ap-input-label">Duration (minutes)</label>
          <div className="ap-select-box">
            <select value={form.duration} onChange={(e) => update("duration", e.target.value)}>
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={45}>45</option>
              <option value={60}>60</option>
            </select>
            <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
          </div>

          <label className="ap-input-label">Reason for Visit</label>
          <textarea rows="3" className="ap-textarea" value={form.reason} onChange={(e) => update("reason", e.target.value)} />

          <h3 className="sub-title">Appointment Status</h3>
          <div className="radio-col">
            <label><input type="radio" name="status" checked={form.status === "Scheduled"} onChange={() => update("status", "Scheduled")} /> Scheduled</label>
            <label><input type="radio" name="status" checked={form.status === "Tentative"} onChange={() => update("status", "Tentative")} /> Tentative</label>
            <label><input type="radio" name="status" checked={form.status === "Waitlist"} onChange={() => update("status", "Waitlist")} /> Waitlist</label>
          </div>

          <label className="ap-input-label">Notes for Staff</label>
          <textarea rows="3" className="ap-textarea" value={form.notes} onChange={(e) => update("notes", e.target.value)} />

          <div className="ap-footer-row">
            <button className="btn-ghost small" onClick={() => navigate(-1)}>Cancel</button>
            <button className="btn-primary small" onClick={submit}>Book Appointment</button>
          </div>
        </div>

        {/* RIGHT: Doctor search + Slots + History Summary */}
        <div className="add-ap-right">
          <div className="panel compact">
            <h2 className="panel-title">Find Doctor & Slots</h2>
            <p className="section-sub">Search doctors and pick an available slot (optional).</p>

            <div className="search-compact w100">
              <FontAwesomeIcon icon={faSearch} className="fa-small" />
              <input placeholder="Search doctors..." value={searchDoctorText} onChange={(e) => setSearchDoctorText(e.target.value)} />
            </div>

            <div style={{ marginTop: 12 }}>
              <div className="ap-select-box">
                <select value={form.doctorId} onChange={(e) => update("doctorId", e.target.value)}>
                  <option value="">Choose doctor</option>
                  {filteredDoctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
                <FontAwesomeIcon icon={faChevronDown} className="ap-select-icon" />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <h4 className="sub-title" style={{ marginBottom: 8 }}>Available Slots</h4>

              {form.doctorId && form.date ? (
                slots.length === 0 ? (
                  <p className="section-sub">No slots available for the selected date.</p>
                ) : (
                  <div className="slots-grid">
                    {slots.map((s) => (
                      <button
                        key={s.start}
                        className={`slot ${!s.available ? "booked" : ""} ${form.slot === s.start ? "selected" : ""}`}
                        onClick={() => handleSelectSlot(s)}
                        disabled={!s.available}
                      >
                        {s.label} {s.available ? "" : "• Booked"}
                      </button>
                    ))}
                  </div>
                )
              ) : (
                <p className="section-sub">Pick a doctor and date to load slots.</p>
              )}
            </div>
          </div>

          {/* <div className="panel compact">
            <h2 className="panel-title">Recent Bookings</h2>
            <p className="section-sub">Your latest appointments</p>
            <div className="history-container">
              {history.length === 0 ? (
                <p className="empty-sm">You have no appointments yet.</p>
              ) : (
                history.map((a) => (
                  <div key={a._id} className="history-card">
                    <div className="history-header">
                      <span className="history-date">{new Date(a.date).toLocaleString()}</span>
                      <button className="delete-btn" onClick={() => deleteAppointment(a._id)}>Delete</button>
                    </div>
                    <div className="history-body">
                      <p><strong>Doctor:</strong> {a.doctorId?.name || "N/A"} ({a.doctorId?.specialty || a.doctorId?.specialization || "N/A"})</p>
                      <p><strong>Reason:</strong> {a.reason || "N/A"}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
}
