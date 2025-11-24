
import React, { useState, useEffect } from "react";
import api from "./api";

export default function DoctorBooking() {
  const [doctors, setDoctors] = useState([]);
  const [selected, setSelected] = useState(null);
  const [bookingStatus, setBookingStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alarm, setAlarm] = useState(null);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    fetchDoctors();
    let poll;
    if (alarm) {
      poll = setInterval(() => fetchDoctors(), 10000);
    }
    return () => poll && clearInterval(poll);
  }, [alarm]);

  const fetchDoctors = () => {
    api.get("/api/products")
      .then((resp) => {
        setDoctors(resp.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load doctors");
        setLoading(false);
      });
  };

  const handleSelect = (doc) => {
    setSelected(doc);
    setBookingStatus(null);
    setAlarm(null);
  };

  const toE164 = (p) => {
    let phone = p.trim();
    if (phone.startsWith("+")) return phone;
    if (phone.startsWith("07") && phone.length === 10) return "+254" + phone.slice(1);
    if (phone.startsWith("254") && phone.length === 12) return "+" + phone;
    return phone;
  };

  const handleBook = async () => {
    try {
      const payload = selected.available ? {} : { phone: toE164(phone) };
      const resp = await api.post(`/api/products/book/${selected.id}`, payload);
      setBookingStatus("Booked successfully!");
      setAlarm(null);
      fetchDoctors();
    } catch (e) {
      if (e.response?.status === 409) {
        setBookingStatus("Doctor is occupied. You will be notified by SMS when available.");
        setAlarm(selected.id);
      } else {
        setBookingStatus("Booking failed. " + (e.response?.data?.error || e.message));
      }
    }
  };

  useEffect(() => {
    if (alarm) {
      const poll = setInterval(async () => {
        const resp = await api.get("/api/products");
        const doc = resp.data.find(d => d.id === alarm);
        if (doc && doc.available) {
          setBookingStatus("Doctor is now available! Please book.");
          setAlarm(null);
        }
      }, 10000);
      return () => clearInterval(poll);
    }
  }, [alarm]);

  return (
    <div className="doctor-booking" style={{ margin: "20px 0", border: "1px solid #eee", borderRadius: 8, padding: 16 }}>
      <h2>Book a Doctor</h2>
      {loading && <div>Loading doctors...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {doctors.map((doc) => (
          <li key={doc.id} style={{ marginBottom: 8 }}>
            <button style={{ padding: "8px 16px", borderRadius: 4, border: "1px solid #ccc", background: selected?.id === doc.id ? "#e0f7fa" : "#fff" }} onClick={() => handleSelect(doc)}>
              {doc.name} ({doc.specialty})<br />
              <span style={{ fontStyle: 'italic', color: '#555' }}>{doc.service}</span><br />
              Fee: KES {doc.fee} - {doc.available ? "Available" : "Occupied"}
            </button>
          </li>
        ))}
      </ul>
      {selected && (
        <div style={{ marginTop: 16 }}>
          <div>Consultation Fee: <b>KES {selected.fee}</b></div>
          <div>Status: <b>{selected.available ? "Available" : "Occupied"}</b></div>
          {!selected.available && (
            <div style={{ marginTop: 8 }}>
              <label>Phone for SMS notification:</label>
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" style={{ marginLeft: 8 }} />
            </div>
          )}
          <button className="cta" style={{ marginTop: 8 }} onClick={handleBook} disabled={!selected.available && !phone}>
            {selected.available ? "Book Doctor" : "Set Alarm for Availability"}
          </button>
        </div>
      )}
      {bookingStatus && (
        <div style={{ marginTop: 16, color: bookingStatus.includes("available") ? "green" : "#00796b", background: '#e0f2f1', padding: '12px', borderRadius: '6px', fontWeight: 'bold', fontSize: 18 }}>
          {bookingStatus}
          {bookingStatus === "Booked successfully!" && (
            <div style={{ marginTop: 8, color: '#333', fontWeight: 'normal', fontSize: 16 }}>
              Thank you for booking. Please wait patiently while we process your request.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
