# OTP Verify

A modern email OTP (One-Time Password) verification app with a beautiful glassmorphic UI.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Features

- 📧 Email OTP verification (6-digit code)
- 🎨 Modern glassmorphic dark UI with gradient backgrounds
- ⏱️ Auto-expiring codes (5 minutes)
- 🔄 Auto-submit when all digits entered
- 📋 Paste support for OTP codes
- 🚫 Rate limiting (5 requests per 15 min)
- 🔒 Max 3 verification attempts per code
- 📱 Fully responsive (mobile-friendly)
- ⚡ Animated transitions and progress stepper

## Tech Stack

- **Frontend:** React 18, CSS3 (custom glassmorphic design)
- **Backend:** Node.js, Express, Nodemailer
- **No database required** — in-memory OTP storage (use Redis for production)

## Quick Start

### Prerequisites

- Node.js 16+ installed
- A Gmail account (for sending OTP emails)

### 1. Clone the repo

```bash
git clone https://github.com/shifanthjasim/otp-verify-app.git
cd otp-verify-app
```

### 2. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your Gmail credentials:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

> **How to get Gmail App Password:**
> 1. Go to https://myaccount.google.com/security
> 2. Enable 2-Step Verification
> 3. Go to https://myaccount.google.com/apppasswords
> 4. Create an app password for "Mail"
> 5. Copy the 16-character password into `.env`

Start the backend:
```bash
npm start
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm start
```

The app opens at `http://localhost:3000`.

## How It Works

1. User enters their email address
2. Backend generates a 6-digit OTP and emails it
3. User enters the OTP in the verification screen
4. Backend verifies the code → success!

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/otp/send` | Send OTP to email |
| POST | `/api/otp/verify` | Verify OTP code |
| POST | `/api/otp/resend` | Resend OTP |

## Project Structure

```
otp-verify-app/
├── backend/
│   ├── server.js          # Express API server
│   ├── .env.example       # Environment variables template
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js              # Main app with step logic
│       ├── components/
│       │   ├── EmailStep.js    # Email input step
│       │   ├── OTPStep.js      # OTP verification step
│       │   └── SuccessStep.js  # Success confirmation
│       └── styles/
│           └── App.css         # All styles (glassmorphic design)
└── README.md
```

## Created By

**Shifanth Jasim**

## License

MIT
