import React, { useState } from "react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function EmailStep({ email, setEmail, onNext }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/otp/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.success) {
        onNext();
      } else {
        setError(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      setError("Server unreachable. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step step--email">
      <div className="step__icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M22 7l-10 6L2 7" />
        </svg>
      </div>
      <h1 className="step__title">Verify Your Email</h1>
      <p className="step__subtitle">Enter your email and we'll send you a 6-digit verification code</p>

      <form onSubmit={handleSubmit} className="step__form">
        <div className="input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="input-field"
            autoFocus
            disabled={loading}
          />
          <span className="input-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
            </svg>
          </span>
        </div>

        {error && <p className="error-msg">{error}</p>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? (
            <span className="btn__loader"></span>
          ) : (
            <>
              Send Code
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default EmailStep;
