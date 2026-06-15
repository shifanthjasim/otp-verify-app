import React, { useState } from "react";
import EmailStep from "./components/EmailStep";
import OTPStep from "./components/OTPStep";
import SuccessStep from "./components/SuccessStep";
import "./styles/App.css";

function App() {
  const [step, setStep] = useState("email"); // email | otp | success
  const [email, setEmail] = useState("");

  return (
    <div className="app">
      {/* Background decoration */}
      <div className="bg-decoration">
        <div className="bg-circle bg-circle--1"></div>
        <div className="bg-circle bg-circle--2"></div>
        <div className="bg-circle bg-circle--3"></div>
      </div>

      <div className="container">
        {/* Progress indicator */}
        <div className="progress-bar">
          <div className={`progress-step ${step === "email" ? "active" : ""} ${step !== "email" ? "done" : ""}`}>
            <span className="progress-dot">1</span>
            <span className="progress-label">Email</span>
          </div>
          <div className="progress-line">
            <div className={`progress-line__fill ${step !== "email" ? "filled" : ""}`}></div>
          </div>
          <div className={`progress-step ${step === "otp" ? "active" : ""} ${step === "success" ? "done" : ""}`}>
            <span className="progress-dot">2</span>
            <span className="progress-label">Verify</span>
          </div>
          <div className="progress-line">
            <div className={`progress-line__fill ${step === "success" ? "filled" : ""}`}></div>
          </div>
          <div className={`progress-step ${step === "success" ? "active" : ""}`}>
            <span className="progress-dot">3</span>
            <span className="progress-label">Done</span>
          </div>
        </div>

        {/* Main card */}
        <div className="card">
          {step === "email" && (
            <EmailStep
              email={email}
              setEmail={setEmail}
              onNext={() => setStep("otp")}
            />
          )}
          {step === "otp" && (
            <OTPStep
              email={email}
              onSuccess={() => setStep("success")}
              onBack={() => setStep("email")}
            />
          )}
          {step === "success" && (
            <SuccessStep email={email} onReset={() => { setStep("email"); setEmail(""); }} />
          )}
        </div>

        <p className="footer-text">Created by Shifanth Jasim</p>
      </div>
    </div>
  );
}

export default App;
