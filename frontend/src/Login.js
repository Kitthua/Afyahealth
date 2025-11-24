import React, { useState, useContext } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import './App.css';

export default function Login(){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const { user, login, loading } = useContext(AuthContext);
  const nav = useNavigate();

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (user) return <Navigate to="/portal" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try{
      await login(email, password);
      nav('/portal');
    }catch(err){
      const errorMsg = err.response?.data?.error || err.message || 'Login failed';
      setError(errorMsg);
    }
  }

  return (
    <div className="container">
      <h2>Sign In</h2>
      <form onSubmit={submit}>
        <div>
          <label>Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Password</label>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        </div>
        {error && <p style={{color:'red'}}>{error}</p>}
        <button className="cta" type="submit">Sign In</button>
      </form>
    </div>
  )
}
