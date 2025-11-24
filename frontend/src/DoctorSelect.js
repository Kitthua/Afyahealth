import React, { useState, useEffect } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";

export default function DoctorSelect() {
  const [doctors, setDoctors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [fee, setFee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/products")
      .then((resp) => {
        // Backend returns an array of doctor objects: { id, name, specialty, service, fee, available }
        // Normalize to the shape this component expects: { doctor, category, fee }
        try {
          const byDoctor = {};
          (resp.data || []).forEach(item => {
            const doctorName = item.name || item.doctor || `Doctor ${item.id || ''}`;
            const category = item.specialty || item.category || '';
            const fee = item.fee || item.price || 0;
            if (!byDoctor[doctorName]) {
              byDoctor[doctorName] = { doctor: doctorName, category, fee };
            }
          });
          setDoctors(Object.values(byDoctor));
        } catch (e) {
          console.error('DoctorSelect parsing error', e);
          setError('Failed to parse doctors');
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('DoctorSelect load error', err);
        setError("Failed to load doctors: " + (err.message || err));
        setLoading(false);
      });
  }, []);

  const handleSelect = (doc) => {
    setSelected(doc);
    setFee(doc.fee);
  };

  const handleProceed = () => {
    // Pass fee to payment page (could use context, localStorage, or query param)
    localStorage.setItem("consultation_fee", fee);
    navigate("/portal/payments");
  };

  return (
    <div className="doctor-select" style={{ margin: "20px 0", border: "1px solid #eee", borderRadius: 8, padding: 16 }}>
      <h2>Select Doctor for Consultation</h2>
      {loading && <div>Loading doctors...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {doctors.map((doc, idx) => (
          <li key={idx} style={{ marginBottom: 8 }}>
            <button style={{ padding: "8px 16px", borderRadius: 4, border: "1px solid #ccc", background: selected === doc ? "#e0f7fa" : "#fff" }} onClick={() => handleSelect(doc)}>
              {doc.doctor} ({doc.category}) - Fee: KES {doc.fee}
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <div style={{ marginTop: 16 }}>
          <div>Consultation Fee: <b>KES {fee}</b></div>
          <button className="cta" style={{ marginTop: 8 }} onClick={handleProceed}>Proceed to Payment</button>
        </div>
      )}
    </div>
  );
}
