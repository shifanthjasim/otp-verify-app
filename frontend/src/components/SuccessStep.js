import React from "react";

function SuccessStep({ email, onReset }) {
  return (
    <div className="step step--success">
      <div className="success-animation">
        <div className="success-circle">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      </div>
      <h1 className="step__title step__title--success">Verified!</h1>
      <p className="step__subtitle">
        <strong>{email}</strong> has been successfully verified.
      </p>
      <p className="success-message">
        You're all set! Your email address has been confirmed.
      </p>
      <button onClick={onReset} className="btn btn--primary btn--outline">
        Verify Another Email
      </button>
    </div>
  );
}

export default SuccessStep;
