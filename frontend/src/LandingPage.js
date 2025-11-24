import React from "react";
import "./LandingPage.css";


function LandingPage() {
  // Prevent external redirects
  React.useEffect(() => {
    if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      window.location.href = 'http://localhost:55603'; // Change to your actual frontend port
    }
  }, []);
  return (
    <div className="container">
      <h1>Welcome to AfyaHealth</h1>
      <p>Kenya's digital hospital platform for secure patient records, AI triage, online pharmacy, and more.</p>
      <div className="cta">
        <a href="/portal">Go to Patient Portal</a>
      </div>
    </div>
  );
}

export default LandingPage;
