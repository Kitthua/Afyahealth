

import React, { useContext } from "react";
import "./App.css";
import { Link } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import Cart from './Cart';
import DoctorBooking from './DoctorBooking';

function Portal() {
  const { user } = useContext(AuthContext);

  return (
    <div className="container">
      <h1>AfyaHealth Patient Portal</h1>
      <p>Welcome {user?.name || user?.displayName || user?.email}. This is your dashboard.</p>
      <ul>
        <li><Link to="/portal/records">View Records</Link></li>
        <li><Link to="/portal/upload">Upload File</Link></li>
        <li><Link to="/portal/payments">Payments</Link></li>
        <li><Link to="/portal/chat">AfyaBot Symptom Checker</Link></li>
      </ul>
        <DoctorBooking />
        <Cart />
      <div className="cta" style={{marginTop:20}}>
        <Link to="/">Return to Landing Page</Link>
      </div>
    </div>
  );
}

export default Portal;
