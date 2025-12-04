// src/pages/admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const [doctorsCount, setDoctorsCount] = useState(0);
  const [patientsCount, setPatientsCount] = useState(0);

  const [newDoctor, setNewDoctor] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    experience: "",
    phone: "",
    hospital: "",
  });

  const [newPatient, setNewPatient] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    gender: "",
    contact: "",
  });

  const fetchCounts = async () => {
    try {
      const d = await axios.get("http://localhost:5000/api/admin/doctors");
      const p = await axios.get("http://localhost:5000/api/admin/patients");
      setDoctorsCount((d.data && d.data.length) || 0);
      setPatientsCount((p.data && p.data.length) || 0);
    } catch (err) {
      console.error("Fetch counts error:", err);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const createDoctor = async () => {
    try {
      const { name, email, password, specialty, experience, phone, hospital } =
        newDoctor;
      if (!name || !email || !password || !specialty)
        return alert("Fill required doctor fields");

      if (!emailRegex.test(email)) {
        return alert("Email must be a valid format like doctor@example.com");
      }

      await axios.post("http://localhost:5000/api/admin/create-doctor", {
        name,
        email,
        password,
        specialty,
        experience,
        phone,
        hospital,
      });

      alert("Doctor created");
      setNewDoctor({
        name: "",
        email: "",
        password: "",
        specialty: "",
        experience: "",
        phone: "",
        hospital: "",
      });
      fetchCounts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Create doctor failed");
    }
  };

  const createPatient = async () => {
    try {
      const { name, email, password, age, gender, contact } = newPatient;
      if (!name || !email || !password || !age || !gender || !contact)
        return alert("Fill required patient fields");

      if (!emailRegex.test(email)) {
        return alert("Email must be a valid format like patient@example.com");
      }

      await axios.post("http://localhost:5000/api/admin/create-patient", newPatient);

      alert("Patient created");
      setNewPatient({ name: "", email: "", password: "", age: "", gender: "", contact: "" });
      fetchCounts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Create patient failed");
    }
  };

  return (
    <main className="dashboard-main">
      <h1>Admin Dashboard</h1>

      <section className="summary">
        <div className="card">
          <h3>Total Doctors</h3>
          <p>{doctorsCount}</p>
        </div>
        <div className="card">
          <h3>Total Patients</h3>
          <p>{patientsCount}</p>
        </div>
      </section>

      <section className="form-section">
        <h2>Create Doctor</h2>
        <div className="form-row">
          <input placeholder="Name" value={newDoctor.name} onChange={e => setNewDoctor({...newDoctor, name: e.target.value})} />
          <input placeholder="Email (doctor@example.com)" value={newDoctor.email} onChange={e => setNewDoctor({...newDoctor, email: e.target.value})} />
          <input type="password" placeholder="Password" value={newDoctor.password} onChange={e => setNewDoctor({...newDoctor, password: e.target.value})} />
          <input placeholder="Specialty" value={newDoctor.specialty} onChange={e => setNewDoctor({...newDoctor, specialty: e.target.value})} />
          <input placeholder="Experience in years" value={newDoctor.experience} onChange={e => setNewDoctor({...newDoctor, experience: e.target.value})} />
          <input placeholder="Phone" value={newDoctor.phone} onChange={e => setNewDoctor({...newDoctor, phone: e.target.value})} />
          <input placeholder="Hospital" value={newDoctor.hospital} onChange={e => setNewDoctor({...newDoctor, hospital: e.target.value})} />
          <button onClick={createDoctor}>Add Doctor</button>
        </div>
      </section>

      <section className="form-section">
        <h2>Create Patient</h2>
        <div className="form-row">
          <input placeholder="Name" value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})} />
          <input placeholder="Email (patient@example.com)" value={newPatient.email} onChange={e => setNewPatient({...newPatient, email: e.target.value})} />
          <input type="password" placeholder="Password" value={newPatient.password} onChange={e => setNewPatient({...newPatient, password: e.target.value})} />
          <input placeholder="Age" value={newPatient.age} onChange={e => setNewPatient({...newPatient, age: e.target.value})} />
          <input placeholder="Gender" value={newPatient.gender} onChange={e => setNewPatient({...newPatient, gender: e.target.value})} />
          <input placeholder="Contact" value={newPatient.contact} onChange={e => setNewPatient({...newPatient, contact: e.target.value})} />
          <button onClick={createPatient}>Add Patient</button>
        </div>
      </section>
    </main>
  );
}
