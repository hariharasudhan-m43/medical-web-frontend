import React, { useContext, useState } from "react";
import "./Sidebar.css";
import { AuthContext } from "../AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faUser,
  faNotesMedical,
  faCalendarCheck,
  faCalendarDays,
  faEnvelopeOpenText,
  faPlus,
  faUsers,
  faChevronDown,
  faChevronUp,
} from "@fortawesome/free-solid-svg-icons";

export default function Sidebar() {
  const { auth, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const role = auth?.role;

  // Appointment submenu toggle
  const [openAppointments, setOpenAppointments] = useState(false);

  const logoutAndGo = () => {
    logout();
    navigate("/login");
  };

  const dashboardPath =
    role === "Admin"
      ? "/admin"
      : role === "Doctor"
      ? "/doctor"
      : "/patient";

  /* =====================================================
     DOCTOR MENU
  ===================================================== */
  const doctorMenu = [
    { type: "item", label: "Dashboard", to: dashboardPath, icon: faHouse },
    { type: "item", label: "Profile", to: "/doctor/profile", icon: faUser },

    {
      type: "group",
      label: "Appointments",
      icon: faCalendarCheck,
      isOpen: openAppointments,
      toggle: () => setOpenAppointments(!openAppointments),
      children: [
        { label: "All Appointments", to: "/doctor/appointments", icon: faCalendarCheck },
        { label: "Add Appointment", to: "/doctor/appointments/add", icon: faPlus },
        { label: "Calendar View", to: "/doctor/appointments/calendar", icon: faCalendarDays },
      ],
    },
    { type: "item", label: "Messages", to: "/doctor/chat", icon: faEnvelopeOpenText },

    { type: "item", label: "Patient Profiles", to: "/doctor/patients", icon: faUsers },
  ];

  /* =====================================================
     ADMIN MENU
  ===================================================== */
  const adminMenu = [
    { type: "item", label: "Dashboard", to: dashboardPath, icon: faHouse },
    { type: "item", label: "Patient Profiles", to: "/admin/patients", icon: faUsers },
    { type: "item", label: "Doctor Profiles", to: "/admin/doctors", icon: faUsers },
  ];

  /* =====================================================
     PATIENT MENU (updated—matches doctor style now)
  ===================================================== */
  const patientMenu = [
    { type: "item", label: "Dashboard", to: dashboardPath, icon: faHouse },
    { type: "item", label: "Profile", to: "/patient/profile", icon: faUser },
    { type: "item", label: "Health Predictor", to: "/patient/predict", icon: faNotesMedical },

    {
      type: "group",
      label: "Appointments",
      icon: faCalendarCheck,
      isOpen: openAppointments,
      toggle: () => setOpenAppointments(!openAppointments),
      children: [
        { label: "Book Appointment", to: "/patient/appointment", icon: faPlus },
        { label: "My Appointments", to: "/patient/appointments", icon: faCalendarCheck },
        // optional:
        { label: "Calendar View", to: "/patient/appointments/calendar", icon: faCalendarDays },
      ],
    },

    { type: "item", label: "Chatbot", to: "/patient/chatbot", icon: faEnvelopeOpenText },
    { type: "item", label: "Messages", to: "/patient/chat", icon: faEnvelopeOpenText },

  ];

  const menu =
    role === "Admin" ? adminMenu : role === "Doctor" ? doctorMenu : patientMenu;

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-header">HM Hospital</div>

        <nav className="sidebar-nav">
          {menu.map((m, i) => {
            if (m.type === "item") {
              return (
                <button
                  key={i}
                  className={`link ${location.pathname === m.to ? "active" : ""}`}
                  onClick={() => navigate(m.to)}
                >
                  <FontAwesomeIcon icon={m.icon} className="icon" />
                  {m.label}
                </button>
              );
            }

            if (m.type === "group") {
              return (
                <div key={i}>
                  <button className="link group-toggle" onClick={m.toggle}>
                    <FontAwesomeIcon icon={m.icon} className="icon" />
                    {m.label}
                    <FontAwesomeIcon
                      icon={m.isOpen ? faChevronUp : faChevronDown}
                      className="chevron-icon"
                    />
                  </button>

                  {m.isOpen && (
                    <div className="submenu">
                      {m.children.map((child) => (
                        <button
                          key={child.to}
                          className={`sublink ${
                            location.pathname === child.to ? "active" : ""
                          }`}
                          onClick={() => navigate(child.to)}
                        >
                          <FontAwesomeIcon icon={child.icon} className="icon" />
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return null;
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button className="logout" onClick={logoutAndGo}>
          Logout
        </button>
      </div>
    </aside>
  );
}
