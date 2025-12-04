// src/pages/patient/PatientHealthPredict.jsx
import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../../AuthContext";
import api from "../../api";
import "./PatientHealthPredict.css";

export default function HealthPredictor() {
  const { auth } = useContext(AuthContext);

  const [form, setForm] = useState({
    age: "",
    weight: "",
    bloodSugar: "",
    heartRate: "",
    bp: "", // expected "120/80"
    symptoms: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [currentPrediction, setCurrentPrediction] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/health/history", {
          headers: { Authorization: `Bearer ${auth?.token}` },
        });
        setHistory(res.data || []);
      } catch (err) {
        console.error("Failed to fetch health history:", err);
      }
    };
    fetchHistory();
  }, [auth]);

  // helpers ---------------------------------------------------------
  const isPositiveInteger = (v) => {
    if (v === "" || v === null || v === undefined) return false;
    const n = Number(v);
    return Number.isInteger(n) && n > 0;
  };

  const isPositiveNumber = (v) => {
    if (v === "" || v === null || v === undefined) return false;
    const n = Number(v);
    return !Number.isNaN(n) && n > 0;
  };

  // Parse blood sugar input:
  // Accepts:
  //  - "120"
  //  - "120/80" -> returns 120
  //  - "120 mg/dl" -> returns 120
  //  - "120/80 mg/dl" -> returns 120
  // Returns numeric value or null if invalid
  const parseBloodSugar = (raw) => {
    if (!raw && raw !== 0) return null;
    const str = String(raw).trim().toLowerCase();

    // remove "mg/dl" or similar
    const cleaned = str.replace(/mg\/dl/g, "").replace(/[^\d\/.-]/g, "");

    // if contains slash, take first numeric part
    if (cleaned.includes("/")) {
      const parts = cleaned.split("/").map((p) => p.trim()).filter(Boolean);
      if (!parts[0]) return null;
      const n = Number(parts[0]);
      return Number.isFinite(n) ? n : null;
    }

    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  };

  // Parse BP as "systolic/diastolic", both integers valid ranges
  // Returns object { systolic, diastolic } or null
  const parseBP = (raw) => {
    if (!raw) return null;
    const str = String(raw).trim();
    const cleaned = str.replace(/[^\d\/-]/g, "");

    if (!cleaned.includes("/")) return null;
    const parts = cleaned.split("/").map((p) => p.trim());

    if (parts.length < 2) return null;
    const s = Number(parts[0]);
    const d = Number(parts[1]);

    if (!Number.isInteger(s) || !Number.isInteger(d)) return null;
    // basic sanity ranges
    if (s < 60 || s > 250 || d < 30 || d > 160) return null;

    return { systolic: s, diastolic: d };
  };

  // submit ----------------------------------------------------------
  const submit = async () => {
    setError("");
    setCurrentPrediction(null);

    // required presence
    if (
      !form.age ||
      !form.weight ||
      !form.bloodSugar ||
      !form.heartRate ||
      !form.bp ||
      !form.symptoms
    ) {
      setError("All fields are required.");
      return;
    }

    // Validate numeric fields
    if (!isPositiveInteger(form.age)) {
      setError("Age must be a positive integer.");
      return;
    }

    if (!isPositiveNumber(form.weight)) {
      setError("Weight must be a positive number (kg).");
      return;
    }

    if (!isPositiveInteger(form.heartRate)) {
      setError("Heart rate must be a positive integer (bpm).");
      return;
    }

    // Parse blood sugar (allow "120", "120 mg/dl", "120/80 mg/dl")
    const parsedBS = parseBloodSugar(form.bloodSugar);
    if (parsedBS === null) {
      setError(
        "Blood Sugar format invalid. Use a number (e.g. 120) or '120/80' — units like 'mg/dl' are allowed but optional."
      );
      return;
    }

    // Parse blood pressure strictly (120/80)
    const parsedBP = parseBP(form.bp);
    if (!parsedBP) {
      setError(
        "Blood Pressure format invalid. Use SYSTOLIC/DIASTOLIC (e.g. 120/80) with reasonable values."
      );
      return;
    }

    // Build payload - convert numeric fields to numbers
    const payload = {
      age: Number(form.age),
      weight: Number(form.weight),
      bloodSugar: parsedBS, // numeric primary BS value
      heartRate: Number(form.heartRate),
      bp: `${parsedBP.systolic}/${parsedBP.diastolic}`, // keep normalized string
      symptoms: form.symptoms.trim(),
    };

    try {
      setLoading(true);
      const res = await api.post("/health/predict", payload, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });

      // show current prediction
      setCurrentPrediction({
        result: res.data.message || JSON.stringify(res.data),
        createdAt: new Date(),
      });

      // optionally update history client-side (if backend returns new record we could push it)
      // reset form
      setForm({
        age: "",
        weight: "",
        bloodSugar: "",
        heartRate: "",
        bp: "",
        symptoms: "",
      });
    } catch (err) {
      console.error("Prediction error:", err);
      setError(
        err.response?.data?.message ||
          err.response?.data?.msg ||
          "Prediction failed (server error)."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/health/history/${id}`, {
        headers: { Authorization: `Bearer ${auth?.token}` },
      });
      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      console.error("Failed to delete prediction:", err);
    }
  };

  return (
    <div className="dashboard-wrapper">
      <main className="admin-main">
        <h1>Health Predictor</h1>

        {/* FORM */}
        <div className="form-container">
          <input
            placeholder="Age"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            inputMode="numeric"
          />

          <input
            placeholder="Weight (kg)"
            value={form.weight}
            onChange={(e) => setForm({ ...form, weight: e.target.value })}
            inputMode="decimal"
          />

          <input
            placeholder="Blood Sugar (e.g., 120 or 120/80 or '120 mg/dl')"
            value={form.bloodSugar}
            onChange={(e) => setForm({ ...form, bloodSugar: e.target.value })}
            title="Accepts 120, 120/80, or 120 mg/dl formats"
          />

          <input
            placeholder="Heart Rate (bpm)"
            value={form.heartRate}
            onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
            inputMode="numeric"
          />

          {/* BLOOD PRESSURE */}
          <input
            placeholder="Blood Pressure (e.g., 120/80)"
            value={form.bp}
            onChange={(e) => setForm({ ...form, bp: e.target.value })}
            title="Use format SYSTOLIC/DIASTOLIC e.g. 120/80"
          />

          {/* SYMPTOMS */}
          <textarea
            placeholder="Symptoms (e.g., dizziness, headache...)"
            value={form.symptoms}
            onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            style={{ minHeight: "60px" }}
          />

          <button onClick={submit} disabled={loading}>
            {loading ? "Predicting..." : "Predict"}
          </button>

          {error && <div className="error">{error}</div>}
        </div>

        {/* CURRENT PREDICTION */}
        {currentPrediction && (
          <div className="report-card" style={{ marginTop: 20 }}>
            <div className="report-header">
              <h2>Current Prediction</h2>
            </div>
            <div className="history-content expanded">
              <pre>{currentPrediction.result}</pre>
            </div>
          </div>
        )}

        {/* HISTORY */}
        <h2 style={{ marginTop: 20 }}>Prediction History</h2>
        {history.length === 0 && <p>No previous predictions.</p>}

        {history.map((item) => {
          if (!item || !item.result) return null;

          const createdAt = item.createdAt
            ? new Date(item.createdAt).toLocaleString()
            : "Unknown Date";

          return (
            <div key={item._id} className="history-box">
              <div
                className="history-header"
                onClick={(e) =>
                  e.currentTarget.nextSibling?.classList.toggle("expanded")
                }
              >
                <span>{createdAt}</span>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(item._id);
                  }}
                >
                  Delete
                </button>
              </div>

              <div className="history-content">
                <pre>{item.result}</pre>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
