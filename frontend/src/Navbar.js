import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';

export default function Navbar(){
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigate();

  const handleLogout = () => {
    logout();
    nav('/');
  };

  return (
    <nav style={{padding:12, background:'#fff', borderBottom:'1px solid #eee'}}>
      <Link to="/" style={{marginRight:12, fontWeight:'bold'}}>AfyaHealth</Link>
      {user ? (
        <>
          <Link to="/portal" style={{marginRight:12}}>Portal</Link>
          <button onClick={handleLogout} style={{marginLeft:12}}>Sign out</button>
        </>
      ) : (
        <>
          <Link to="/login" style={{marginRight:12}}>Sign in</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  )
}
