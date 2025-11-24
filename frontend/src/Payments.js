import React, { useState } from 'react';
import api from './api';

const COUNTRY_CODES = [
  { code: 'KE', name: 'Kenya', prefix: '254' },
  // Add more countries if needed
];


export default function Payments(){
  const [country, setCountry] = useState('KE');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState(() => localStorage.getItem("consultation_fee") || '');
  const [msg, setMsg] = useState(null);

  // Convert 07XXXXXXXX to 2547XXXXXXXX for Kenya
  const toE164 = (phone, country) => {
    let p = phone.trim();
    if (country === 'KE') {
      if (p.startsWith('+')) p = p.slice(1);
      if (p.startsWith('07') && p.length === 10) return '254' + p.slice(1);
      if (p.startsWith('254') && p.length === 12) return p;
    }
    return p;
  };

  const doMpesa = async () => {
    const e164 = toE164(phone, country);
    if (!/^2547\d{8}$/.test(e164)) {
      setMsg('Phone must start with 07XXXXXXXX and be a valid Kenyan number.');
      return;
    }
    try{
      const resp = await api.post('/api/payment/mpesa', { phone: e164, amount });
      setMsg(JSON.stringify(resp.data));
    }catch(e){
      setMsg('Error: ' + (e.response?.data?.error||e.message));
    }
  }

  return (
    <div className="container">
      <h2>Payments</h2>
      <div>
        <label>Country</label>
        <select value={country} onChange={e=>setCountry(e.target.value)}>
          {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.name} (+{c.prefix})</option>)}
        </select>
      </div>
      <div>
        <label>Phone (M-Pesa)</label>
        <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="07XXXXXXXX" />
      </div>
      <div>
        <label>Amount (KES)</label>
        <input value={amount} onChange={e=>setAmount(e.target.value)} />
      </div>
      <button className="cta" onClick={doMpesa}>Pay with M-Pesa</button>
      {msg && <pre style={{whiteSpace:'pre-wrap'}}>{msg}</pre>}
    </div>
  )
}
