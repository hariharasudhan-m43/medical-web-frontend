import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./DoctorPage.css";

export default function DoctorProfile() {
  const { auth } = useContext(AuthContext);
  const doctorId = auth?.user?._id || auth?.doctorId;

  const [form, setForm] = useState({
    name: "",
    email: "",
    specialization: "",
  });

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!doctorId) {
      setMsg("Doctor ID not found");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const res = await api.get(`/doctors/profile/${doctorId}`);

        if (cancelled) return;

        setForm({
          name: res.data.name || "",
          email: res.data.email || "",
          specialization: res.data.specialization || "",
        });

      } catch (err) {
        console.error("Error fetching profile:", err);
        setMsg("Failed to fetch profile");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [doctorId]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      const res = await api.put(`/doctors/profile/${doctorId}`, form);
      setMsg("Profile updated successfully");
    } catch (err) {
      console.error("Update error:", err);
      setMsg("Update failed");
    }
  };

  if (loading) return <div className="page-loading">Loading profile...</div>;

  return (
    <main className="dashboard-main">
      <h1>Doctor Profile</h1>
      <form className="form-card" onSubmit={handleSubmit}>
        <label>Name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label>Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>Specialization
          <input name="specialization" value={form.specialization} onChange={handleChange} />
        </label>

        <button className="btn-primary" type="submit">Save Changes</button>
        {msg && <p className="notice">{msg}</p>}
      </form>
    </main>
  );
}
