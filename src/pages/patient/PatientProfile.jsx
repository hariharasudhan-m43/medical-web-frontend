// src/pages/patient/PatientProfile.jsx
import React, { useContext, useEffect, useState } from "react";
import api from "../../api";
import { AuthContext } from "../../AuthContext";
import "./PatientProfile.css";

export default function PatientProfile() {
  const { auth } = useContext(AuthContext);
  const user = auth?.user;
  const token = auth?.token;

  const [form, setForm] = useState({
    name: "",
    email: "",
    age: "",
    weight: "",
    bloodSugar: "",
    heartRate: "",
    contact: "",
    bloodPressure: ""
  });

  const [message, setMessage] = useState("");

  // Load initial data from auth.user
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        age: user.age || "",
        weight: user.weight || "",
        bloodSugar: user.bloodSugar || "",
        heartRate: user.heartRate || "",
        contact: user.contact || "",
        bloodPressure: user.bloodPressure || ""
      });
    }
  }, [user]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const updateProfile = async (e) => {
    e.preventDefault();
    setMessage("");

    const userId = user?._id || user?.id;
    if (!userId) {
      return alert("User ID missing. Please log in again.");
    }

    try {
      await api.put(`/patients/${userId}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);
      alert(err.response?.data?.msg || "Update failed");
    }
  };

  return (
    <div className="dashboard-wrapper">
      <main className="admin-main">
        <div className="profile-form">
          <h2>Patient Profile</h2>

          <form onSubmit={updateProfile}>
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input name="email" value={form.email} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Age</label>
              <input name="age" value={form.age} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Contact</label>
              <input name="contact" value={form.contact} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Weight (kg)</label>
              <input name="weight" value={form.weight} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Blood Sugar (mg/dL)</label>
              <input name="bloodSugar" value={form.bloodSugar} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Heart Rate (bpm)</label>
              <input name="heartRate" value={form.heartRate} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Blood Pressure (e.g. 120/80)</label>
              <input name="bloodPressure" value={form.bloodPressure} onChange={handleChange} />
            </div>

            <button type="submit" className="btn-save">
              Save
            </button>
          </form>

          {message && <div className="message">{message}</div>}
        </div>
      </main>
    </div>
  );
}
