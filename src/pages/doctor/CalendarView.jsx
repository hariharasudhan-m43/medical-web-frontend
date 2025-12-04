// src/pages/doctor/CalendarView.jsx
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./DoctorPage.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
  faPlus,
  faCalendarDay,
  faCalendarWeek,
  faCalendarAlt,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

export default function CalendarView() {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const doctorId = auth?.user?._id || auth?.doctorId;

  const [appointments, setAppointments] = useState([]);
  const [workingHours, setWorkingHours] = useState({ start: 9, end: 17 });
  const [view, setView] = useState("day"); // day | week | month
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  /* ----------------------------- Load Data ----------------------------- */
  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setLoading(true);

      const [ap, doc] = await Promise.all([
        api.get(`/appointments/doctor/${doctorId}`),
        api.get(`/doctors/profile/${doctorId}`),
      ]);

      setAppointments(ap.data || []);

      const wh = doc.data?.workingHours;
      const sh = Number(wh?.start?.split(":")[0] || 9);
      const eh = Number(wh?.end?.split(":")[0] || 17);
      setWorkingHours({ start: sh, end: eh });
    } catch (err) {
      console.error("Calendar load error:", err);
    } finally {
      setLoading(false);
    }
  }

  /* ------------------------------ Navigation ------------------------------ */
  const goToday = () => setCurrentDate(new Date());
  const prev = () => {
    const d = new Date(currentDate);
    if (view === "day") d.setDate(d.getDate() - 1);
    if (view === "week") d.setDate(d.getDate() - 7);
    if (view === "month") d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };
  const next = () => {
    const d = new Date(currentDate);
    if (view === "day") d.setDate(d.getDate() + 1);
    if (view === "week") d.setDate(d.getDate() + 7);
    if (view === "month") d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  if (loading) return <div className="page-loading">Loading calendar…</div>;

  /* ===============================
     1. DAY VIEW (Timeline)
  =============================== */

  const MIN_PER_PX = 1;
  const dayAppointments = appointments.filter((a) => {
    const d = new Date(a.date);
    return d.toDateString() === currentDate.toDateString();
  });

  const totalMinutes = (workingHours.end - workingHours.start) * 60;
  const timelineHeight = totalMinutes * MIN_PER_PX;

  const getTop = (date) => {
    const d = new Date(date);
    const mins = d.getHours() * 60 + d.getMinutes();
    const start = workingHours.start * 60;
    return (mins - start) * MIN_PER_PX;
  };

  /* ===============================
     2. WEEK VIEW
  =============================== */

  function getMonday(d) {
    d = new Date(d);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  const weekStart = getMonday(currentDate);
  const weekDays = [...Array(7)].map((_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  /* ===============================
     3. MONTH VIEW
  =============================== */

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const daysInMonth = lastDay.getDate();

  const monthCells = [];

  for (let i = 0; i < startOffset; i++) monthCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) monthCells.push(new Date(year, month, d));
  while (monthCells.length % 7 !== 0) monthCells.push(null);

  /* ===============================
     Render
  =============================== */

  return (
    <div className="dashboard-main compact calendar-page">

      {/* ---------- HEADER ---------- */}
      <div className="calendar-header">
        <div className="left">
          <h1 className="calendar-title">Appointment Calendar</h1>
          <p className="calendar-sub">Day, Week, and Month scheduling</p>
        </div>

        <div className="right">
          <button className="btn-ghost tiny" onClick={goToday}>Today</button>
          <button className="icon-btn tiny" onClick={prev}><FontAwesomeIcon icon={faChevronLeft} /></button>
          <button className="icon-btn tiny" onClick={next}><FontAwesomeIcon icon={faChevronRight} /></button>
          <div className="date-label">{currentDate.toDateString()}</div>

          <button
            className="btn-primary small"
            onClick={() => navigate("/doctor/appointments/add")}
          >
            <FontAwesomeIcon icon={faPlus} /> New
          </button>
        </div>
      </div>

      {/* ---------- VIEW TABS ---------- */}
      <div className="view-tabs">
        <button className={`tab-seg ${view === "day" ? "active" : ""}`} onClick={() => setView("day")}>
          <FontAwesomeIcon icon={faCalendarDay} /> Day
        </button>
        <button className={`tab-seg ${view === "week" ? "active" : ""}`} onClick={() => setView("week")}>
          <FontAwesomeIcon icon={faCalendarWeek} /> Week
        </button>
        <button className={`tab-seg ${view === "month" ? "active" : ""}`} onClick={() => setView("month")}>
          <FontAwesomeIcon icon={faCalendarAlt} /> Month
        </button>
      </div>

      {/* ---------- MAIN PANEL ---------- */}
      <div className="panel compact calendar-main">

        {/* ---------------- DAY VIEW ---------------- */}
        {view === "day" && (
          <div className="timeline" style={{ height: timelineHeight }}>

            {/* Time Column */}
            <div className="time-col">
              {Array.from({ length: workingHours.end - workingHours.start + 1 }).map((_, i) => {
                const hour = workingHours.start + i;
                return (
                  <div key={hour} className="time-slot">
                    {hour}:00
                  </div>
                );
              })}
            </div>

            {/* Slots + Appointments */}
            <div className="slots-col">
              {Array.from({ length: workingHours.end - workingHours.start }).map((_, i) => (
                <div key={i} className="slot-row" />
              ))}

              <div className="appts-layer">
                {dayAppointments.map((a) => {
                  const dur = a.duration || 30;
                  const patient = a.patientId;

                  return (
                    <div
                      key={a._id}
                      className={`appt-card ${(a.status || "scheduled").toLowerCase()}`}
                      style={{
                        top: getTop(a.date),
                        height: dur * MIN_PER_PX,
                      }}
                    >
                      <div className="appt-left">
                        <div className="appt-avatar">{(patient?.name || "?")[0]}</div>
                        <div className="appt-info">
                          <div className="appt-name">{patient?.name}</div>
                          <div className="appt-time">{a.time}</div>
                        </div>
                      </div>

                      <div className="appt-right">
                        <div className="appt-status-pill">{a.status}</div>
                        <div className="appt-type">{a.type}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- WEEK VIEW ---------------- */}
        {view === "week" && (
          <div className="week-grid">
            {weekDays.map((day, idx) => {
              const daily = appointments.filter(
                (a) => new Date(a.date).toDateString() === day.toDateString()
              );

              return (
                <div key={idx} className="week-col">
                  <div className="week-col-header">
                    {day.toLocaleDateString("en-US", { weekday: "short" })}<br />
                    {day.getDate()}
                  </div>

                  <div className="week-col-body">
                    {daily.length === 0 ? (
                      <p className="empty-sm">No appointments</p>
                    ) : (
                      daily.map((a) => (
                        <div key={a._id} className="week-appt">
                          <div className="w-time">{a.time}</div>
                          <div className="w-name">{a.patientId?.name}</div>
                          <div className={`w-status ${(a.status || "").toLowerCase()}`}>{a.status}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ---------------- MONTH VIEW ---------------- */}
        {view === "month" && (
          <div className="month-grid">

            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="month-header">{d}</div>
            ))}

            {monthCells.map((day, idx) => {
              if (!day) return <div key={idx} className="month-cell empty" />;

              const list = appointments.filter(
                (a) => new Date(a.date).toDateString() === day.toDateString()
              );

              return (
                <div key={idx} className="month-cell">
                  <div className="day-number">{day.getDate()}</div>

                  {list.map((a) => (
                    <div key={a._id} className="month-appt">
                      {a.time} — {a.patientId?.name}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
