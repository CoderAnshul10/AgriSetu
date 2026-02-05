# AgriSetu

Farmer to buyer marketplace with MSP price transparency.

## Tech Stack

Node.js, Express, MongoDB, EJS, Razorpay

## Setup

```bash
npm install
```

Create `.env`:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/agrisetu
SESSION_SECRET=your-secret
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=your_secret
```

Run:
```bash
npm run dev
```

## Features

- Farmer/Buyer roles with session auth
- Crop listings with MSP reference
- Order management with Razorpay payments
