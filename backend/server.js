/**
 * OTP Verify — Email OTP Verification API
 * Created by Shifanth Jasim
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 5000;

/* ----------------------------------------------------------------- *
 * Middleware
 * ----------------------------------------------------------------- */
app.use(cors());
app.use(express.json());

// Rate limiting: max 5 OTP requests per email per 15 minutes
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many OTP requests. Try again in 15 minutes." },
  keyGenerator: (req) => req.body.email || req.ip,
});

/* ----------------------------------------------------------------- *
 * In-memory OTP store (use Redis in production)
 * ----------------------------------------------------------------- */
const otpStore = new Map();

const OTP_LENGTH = parseInt(process.env.OTP_LENGTH) || 6;
const OTP_EXPIRY = (parseInt(process.env.OTP_EXPIRY_MINUTES) || 5) * 60 * 1000;

function generateOTP() {
  const min = Math.pow(10, OTP_LENGTH - 1);
  const max = Math.pow(10, OTP_LENGTH) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
}

/* ----------------------------------------------------------------- *
 * Email transporter
 * ----------------------------------------------------------------- */
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendOTPEmail(email, otp) {
  const mailOptions = {
    from: `"OTP Verify" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Verification Code",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px;">
        <div style="background: white; border-radius: 12px; padding: 40px 32px; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.15);">
          <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;">
            <span style="font-size: 28px; color: white;">🔐</span>
          </div>
          <h1 style="margin: 0 0 8px; font-size: 22px; color: #1a1a2e;">Verification Code</h1>
          <p style="margin: 0 0 24px; color: #6b7280; font-size: 14px;">Enter this code to verify your email address</p>
          <div style="background: #f3f4f6; border-radius: 12px; padding: 20px; margin: 0 0 24px;">
            <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #1a1a2e;">${otp}</span>
          </div>
          <p style="margin: 0; color: #9ca3af; font-size: 12px;">This code expires in 5 minutes. Do not share it with anyone.</p>
        </div>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
}

/* ----------------------------------------------------------------- *
 * Routes
 * ----------------------------------------------------------------- */

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "OTP Verify API", author: "Shifanth Jasim" });
});

// Send OTP
app.post("/api/otp/send", otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ success: false, message: "Valid email is required." });
    }

    const otp = generateOTP();
    const expiresAt = Date.now() + OTP_EXPIRY;

    // Store OTP
    otpStore.set(email.toLowerCase(), { otp, expiresAt, attempts: 0 });

    // Send email
    await sendOTPEmail(email, otp);

    console.log(`OTP sent to ${email}`);
    res.json({ success: true, message: "OTP sent successfully. Check your email." });
  } catch (error) {
    console.error("Error sending OTP:", error.message);
    res.status(500).json({ success: false, message: "Failed to send OTP. Check email configuration." });
  }
});

// Verify OTP
app.post("/api/otp/verify", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP are required." });
  }

  const stored = otpStore.get(email.toLowerCase());

  if (!stored) {
    return res.status(400).json({ success: false, message: "No OTP found. Request a new one." });
  }

  // Check expiry
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(email.toLowerCase());
    return res.status(400).json({ success: false, message: "OTP has expired. Request a new one." });
  }

  // Check max attempts (3)
  if (stored.attempts >= 3) {
    otpStore.delete(email.toLowerCase());
    return res.status(400).json({ success: false, message: "Too many attempts. Request a new OTP." });
  }

  // Verify
  if (stored.otp === otp) {
    otpStore.delete(email.toLowerCase());
    return res.json({ success: true, message: "Email verified successfully! ✓" });
  }

  // Wrong OTP
  stored.attempts += 1;
  res.status(400).json({
    success: false,
    message: `Invalid OTP. ${3 - stored.attempts} attempts remaining.`,
  });
});

// Resend OTP
app.post("/api/otp/resend", otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ success: false, message: "Valid email is required." });
    }

    const otp = generateOTP();
    const expiresAt = Date.now() + OTP_EXPIRY;

    otpStore.set(email.toLowerCase(), { otp, expiresAt, attempts: 0 });
    await sendOTPEmail(email, otp);

    console.log(`OTP resent to ${email}`);
    res.json({ success: true, message: "New OTP sent successfully." });
  } catch (error) {
    console.error("Error resending OTP:", error.message);
    res.status(500).json({ success: false, message: "Failed to resend OTP." });
  }
});

/* ----------------------------------------------------------------- *
 * Start server
 * ----------------------------------------------------------------- */
app.listen(PORT, () => {
  console.log(`OTP Verify API running on http://localhost:${PORT}`);
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("⚠️  EMAIL_USER and EMAIL_PASS not set. Copy .env.example to .env and configure.");
  }
});
