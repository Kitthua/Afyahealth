import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import LandingPage from "./LandingPage";
import Portal from "./Portal";
import Login from './Login';
import Register from './Register';
import Navbar from './Navbar';
import { AuthProvider } from './AuthContext';
import ProtectedRoute from './ProtectedRoute';
import Records from './Records';
import UploadFile from './UploadFile';
import Payments from './Payments';
import Chatbot from './Chatbot';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/portal" element={<ProtectedRoute><Portal /></ProtectedRoute>} />
          <Route path="/portal/records" element={<ProtectedRoute><Records /></ProtectedRoute>} />
          <Route path="/portal/upload" element={<ProtectedRoute><UploadFile /></ProtectedRoute>} />
          <Route path="/portal/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
          <Route path="/portal/chat" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
