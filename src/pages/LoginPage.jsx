// src/pages/LoginPage.jsx
import React, { useState, useContext, useEffect } from "react";
import api from "../api";
import { AuthContext } from "../AuthContext";
import "./LoginPage.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faUserMd,
  faEnvelope,
  faLock,
  faShieldAlt,
  faChartLine,
  faComments,
  faHospital,
  faHeartbeat,
  faClinicMedical,
  faCapsules
} from "@fortawesome/free-solid-svg-icons";

export default function LoginPage() {
  const { login } = useContext(AuthContext);

  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const floatingItems = [
    { icon: faHeartbeat, left: 10, top: 20, delay: 0, duration: 7 },
    { icon: faClinicMedical, left: 80, top: 25, delay: 1, duration: 6 },
    { icon: faCapsules, left: 30, top: 70, delay: 2, duration: 8 },
    { icon: faHospital, left: 60, top: 80, delay: 1.5, duration: 7 },
    { icon: faComments, left: 50, top: 40, delay: 2.5, duration: 9 },
  ];

  const roleOptions = [
    { key: "patient", label: "Patient", icon: faUser },
    { key: "doctor", label: "Doctor", icon: faUserMd },
    { key: "admin", label: "Admin", icon: faHospital }
  ];

  const selectRole = (key) => {
    setRole(key);
    setError("");
  };

  // Advanced Parallax
  useEffect(() => {
    let x = 0, y = 0;
    let targetX = 0, targetY = 0;
    const friction = 0.08;

    const move = (e) => {
      const rect = document.body.getBoundingClientRect();
      targetX = (e.clientX - rect.width / 2) / rect.width;
      targetY = (e.clientY - rect.height / 2) / rect.height;
    };

    const animate = () => {
      x += (targetX - x) * friction;
      y += (targetY - y) * friction;

      const moveX = x * 60;
      const moveY = y * 60;
      const moveX2 = x * 120;
      const moveY2 = y * 120;
      const moveX3 = x * 30;
      const moveY3 = y * 30;

      document.querySelectorAll(".lp-blob").forEach((blob) => {
        blob.style.transform = `translate(${moveX2}px, ${moveY2}px) scale(1.05)`;
      });

      document.querySelectorAll(".lp-floating-icon").forEach((icon) => {
        icon.style.transform = `translate(${moveX3}px, ${moveY3}px)`;
      });

      const card = document.querySelector(".lp-container");
      if (card) {
        card.style.transform = `
          perspective(1000px)
          rotateX(${y * -8}deg)
          rotateY(${x * 8}deg)
        `;
      }

      requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", move);
    animate();

    return () => window.removeEventListener("mousemove", move);
  }, []);

  const handleLogin = async (ev) => {
    ev.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/auth/login", {
        email,
        password,
        role:
          role === "admin"
            ? "Admin"
            : role === "doctor"
            ? "Doctor"
            : "Patient",
      });

      login({ token: res.data.token, role: res.data.role, user: res.data.user });

      if (res.data.role === "Admin") window.location.href = "/admin";
      else if (res.data.role === "Doctor") window.location.href = "/doctor";
      else window.location.href = "/patient";
    } catch (err) {
      setError(
        err.response?.data?.msg ||
        err.response?.data?.message ||
        "Authentication failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-page">
      <div className="lp-bg">
        <div className="lp-blob blob-1"></div>
        <div className="lp-blob blob-2"></div>
        <div className="lp-blob blob-3"></div>

        {floatingItems.map((it, i) => (
          <div
            key={i}
            className="lp-floating-icon"
            style={{
              left: `${it.left}%`,
              top: `${it.top}%`,
              animationDelay: `${it.delay}s`,
              animationDuration: `${it.duration}s`,
            }}
          >
            <FontAwesomeIcon icon={it.icon} />
          </div>
        ))}
      </div>

      <div className="lp-container">
        {/* LEFT */}
        <div className="lp-left">
          <div className="lp-left-inner">
            <div className="lp-brand">
              <div className="lp-logo">
                <FontAwesomeIcon icon={faShieldAlt} />
              </div>
              <div className="lp-brand-text">
                <h1>AI Healthcare</h1>
                <p>Management System</p>
              </div>
            </div>

            <ul className="lp-features">
              <li>
                <div className="fi-icon">
                  <FontAwesomeIcon icon={faChartLine} />
                </div>
                <div>
                  <strong>AI-Powered Diagnostics</strong><br/>
                  <small>Advanced machine learning algorithms</small>
                </div>
              </li>

              <li>
                <div className="fi-icon">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <div>
                  <strong>Secure Role-Based Access</strong><br/>
                  <small>Protected patient data</small>
                </div>
              </li>

              <li>
                <div className="fi-icon">
                  <FontAwesomeIcon icon={faHospital} />
                </div>
                <div>
                  <strong>Real-Time Analytics</strong><br/>
                  <small>Healthcare insights</small>
                </div>
              </li>
            </ul>

            <div className="lp-security">
              <h3><FontAwesomeIcon icon={faShieldAlt} /> HIPAA Compliant</h3>
              <p>Enterprise-grade encrypted healthcare system.</p>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="lp-right">
          <div className="lp-right-inner">
            <div className="lp-header">
              <h2>Welcome Back</h2>
              <p>Select your role and log in</p>
            </div>

            <div className="lp-role-selector">
              {roleOptions.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  className={`role-btn ${role === r.key ? "active" : ""}`}
                  onClick={() => selectRole(r.key)}
                >
                  <div className="role-icon">
                    <FontAwesomeIcon icon={r.icon} />
                  </div>
                  <div className="role-name">{r.label}</div>
                </button>
              ))}
            </div>

            <form className="lp-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <span className="input-icon"><FontAwesomeIcon icon={faEnvelope} /></span>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <span className="input-icon"><FontAwesomeIcon icon={faLock} /></span>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && <div className="lp-error">{error}</div>}

              <button className="login-btn" type="submit" disabled={loading}>
                {loading ? "Signing in…" : "Login to Dashboard"}
              </button>
              <p>Admin: admin@gmail.com </p>
              <p>Password: admin123</p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
