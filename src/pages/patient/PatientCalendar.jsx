// src/pages/patient/PatientCalendar.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./PatientAppointment.css";

import {
  faChevronLeft,
  faChevronRight,
  faCalendarDay,
  faCalendarWeek,
  faCalendarAlt,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const HOURS_START = 8;
const HOURS_END = 18;
const MINUTES_PER_PX = 1;

function minutesSinceStart(date) {
  const d = new Date(date);
  const start = new Date(d);
  start.setHours(HOURS_START, 0, 0, 0);
  return Math.max(0, Math.floor((d - start) / 60000));
}

export default function PatientCalendar() {
  const { auth } = useContext(AuthContext);

  // ✅ FIX: ALWAYS USE auth.patientId (normalized)
  const patientId = auth?.patientId;

  const [appointments, setAppointments] = useState([]);
  const [view, setView] = useState("day");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/appointments/patient/${patientId}`);
      setAppointments(res.data || []);
    } catch (err) {
      console.error("Calendar load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!patientId) return;
    load();
  }, [patientId]);

  const filtered = appointments.filter((a) => {
    const d = new Date(a.date);
    if (view === "day") {
      return (
        d.getFullYear() === currentDate.getFullYear() &&
        d.getMonth() === currentDate.getMonth() &&
        d.getDate() === currentDate.getDate()
      );
    }
    return true;
  });

  const goToday = () => setCurrentDate(new Date());

  const prev = () => {
    const d = new Date(currentDate);
    if (view === "day") d.setDate(d.getDate() - 1);
    else if (view === "week") d.setDate(d.getDate() - 7);
    else d.setMonth(d.getMonth() - 1);
    setCurrentDate(d);
  };

  const next = () => {
    const d = new Date(currentDate);
    if (view === "day") d.setDate(d.getDate() + 1);
    else if (view === "week") d.setDate(d.getDate() + 7);
    else d.setMonth(d.getMonth() + 1);
    setCurrentDate(d);
  };

  const timelineMinutes = (HOURS_END - HOURS_START) * 60;
  const timelineHeight = timelineMinutes * MINUTES_PER_PX;

  if (loading) return <div className="patient-loading">Loading calendar…</div>;

  return (
    <main className="dashboard-main compact calendar-page">
      <div className="calendar-header">
        <div className="left">
          <h1 className="calendar-title">Appointment Calendar</h1>
          <p className="calendar-sub">Day, week & month overview</p>
        </div>

        <div className="right">
          <div className="date-controls">
            <button className="btn-ghost tiny" onClick={goToday}>Today</button>
            <button className="icon-btn tiny" onClick={prev}>
              <FontAwesomeIcon icon={faChevronLeft}/>
            </button>
            <button className="icon-btn tiny" onClick={next}>
              <FontAwesomeIcon icon={faChevronRight}/>
            </button>
            <div className="date-label">{currentDate.toLocaleDateString()}</div>
          </div>
        </div>
      </div>

      {/* VIEW TABS */}
      <div className="view-tabs">
        <button className={`tab-seg ${view === "day" ? "active" : ""}`} onClick={() => setView("day")}>
          <FontAwesomeIcon icon={faCalendarDay}/> Day
        </button>

        <button className={`tab-seg ${view === "week" ? "active" : ""}`} onClick={() => setView("week")}>
          <FontAwesomeIcon icon={faCalendarWeek}/> Week
        </button>

        <button className={`tab-seg ${view === "month" ? "active" : ""}`} onClick={() => setView("month")}>
          <FontAwesomeIcon icon={faCalendarAlt}/> Month
        </button>
      </div>

      <div className="calendar-main panel compact">
        {/* DAY VIEW */}
        {view === "day" && (
          <div className="timeline" style={{ height: timelineHeight + 20 }}>
            <div className="time-col">
              {Array.from({ length: HOURS_END - HOURS_START + 1 }).map((_, i) => {
                const hour = HOURS_START + i;
                return <div className="time-slot" key={hour}>{hour}:00</div>;
              })}
            </div>

            <div className="slots-col">
              {Array.from({ length: HOURS_END - HOURS_START }).map((_, i) => (
                <div className="slot-row" key={i} />
              ))}

              <div className="appts-layer">
                {filtered.map((a) => {
                  const startMin = minutesSinceStart(a.date);
                  const height = Math.max(28, a.duration || 30);

                  return (
                    <div
                      key={a._id}
                      className={`appt-card ${a.status.toLowerCase()}`}
                      style={{ top: startMin, height }}
                    >
                      <div className="appt-left">
                        <div className="appt-avatar">
                          {(a.doctorId?.name || "?").charAt(0)}
                        </div>
                        <div className="appt-info">
                          <div className="appt-name">{a.doctorId?.name}</div>
                          <div className="appt-time">{a.time} ({a.type})</div>
                        </div>
                      </div>

                      <div className="appt-right">
                        <div className="appt-status-pill">{a.status}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {view === "week" && (
          <div className="week-grid">
            {Array.from({ length: 7 }).map((_, i) => {
              const d = new Date(currentDate);
              d.setDate(currentDate.getDate() - currentDate.getDay() + i);

              const dayApps = appointments.filter((a) => {
                const ad = new Date(a.date);
                return ad.toDateString() === d.toDateString();
              });

              return (
                <div className="week-col" key={i}>
                  <div className="week-col-header">
                    {d.toLocaleDateString(undefined, { weekday: "short" })} <br/>
                    {d.getDate()}
                  </div>

                  <div className="week-col-body">
                    {dayApps.length === 0 && <div className="empty-sm">No appointments</div>}

                    {dayApps.map((a) => (
                      <div key={a._id} className="week-appt">
                        <div className="w-time">{a.time}</div>
                        <div className="w-name">{a.doctorId?.name}</div>
                        <div className={`w-status ${a.status.toLowerCase()}`}>{a.status}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MONTH VIEW */}
        {view === "month" && (
          <>
            <div className="month-grid">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d)=>(<div key={d} className="month-header">{d}</div>))}
            </div>

            <div className="month-grid">
              {(() => {
                const year = currentDate.getFullYear();
                const month = currentDate.getMonth();
                const first = new Date(year, month, 1);
                const last = new Date(year, month + 1, 0);

                const prefix = first.getDay();
                const total = prefix + last.getDate();

                return Array.from({ length: total }).map((_, i) => {
                  if (i < prefix) return <div key={i} className="month-cell empty"></div>;

                  const dateNum = i - prefix + 1;
                  const d = new Date(year, month, dateNum);

                  const dayApps = appointments.filter((a) => {
                    const ad = new Date(a.date);
                    return ad.toDateString() === d.toDateString();
                  });

                  return (
                    <div key={i} className="month-cell">
                      <div className="day-number">{dateNum}</div>

                      {dayApps.map((a) => (
                        <div key={a._id} className="month-appt">
                          {a.time} — {a.doctorId?.name}
                        </div>
                      ))}
                    </div>
                  );
                });
              })()}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
