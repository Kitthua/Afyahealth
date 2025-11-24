
import React, { useState, useEffect } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";

export default function Cart() {
  const [showCart, setShowCart] = useState(false);
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/api/products")
      .then((resp) => {
        setItems(resp.data);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load products");
        setLoading(false);
      });
  }, []);

  return (
    <div className="cart-summary" style={{ margin: "20px 0", border: "1px solid #eee", borderRadius: 8, padding: 16 }}>
      <button className="cta" onClick={() => setShowCart((v) => !v)}>
        {showCart ? "Hide Cart" : `Show Cart (${items.length} items)`}
      </button>
      {loading && <div>Loading products...</div>}
      {error && <div style={{ color: "red" }}>{error}</div>}
      {showCart && !loading && !error && (
        <div style={{ maxHeight: 300, overflowY: "auto", marginTop: 16 }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Item</th>
                <th style={{ textAlign: "left" }}>Specialty</th>
                <th style={{ textAlign: "right" }}>Fee (KES)</th>
                <th style={{ textAlign: "center" }}>Select</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.specialty}</td>
                  <td style={{ textAlign: "right" }}>{item.fee}</td>
                  <td style={{ textAlign: "center" }}>
                    <button onClick={() => setSelected(item)} style={{ background: selected?.id === item.id ? '#00796b' : '#e0f2f1', color: selected?.id === item.id ? '#fff' : '#00796b', border: 'none', borderRadius: 4, padding: '4px 12px', cursor: 'pointer' }}>Select</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected && (
        <div style={{ marginTop: 16, fontWeight: "bold", fontSize: 18, color: '#00796b', background: '#e0f2f1', padding: '12px', borderRadius: '6px' }}>
          Amount to Pay: <span style={{ fontWeight: 'bold', fontSize: 22 }}>KES {selected.fee}</span>
          <div style={{ marginTop: 12 }}>
            <button className="cta" style={{ fontSize: 18, padding: '8px 24px', background: '#00796b', color: '#fff', border: 'none', borderRadius: 6 }} onClick={() => navigate('/portal/payments')}>
              Proceed to Payment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
