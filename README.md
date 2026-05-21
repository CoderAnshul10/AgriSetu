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

## Deployment

This app is best deployed as a long-running Node.js web service on Render or Railway, with MongoDB Atlas for the database.

Recommended production variables:

```bash
PORT=3000
NODE_ENV=production
MONGODB_URI=your-mongodb-atlas-uri
SESSION_SECRET=your-long-random-secret
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-secret
```

Deploy on Render:
1. Push the project to GitHub.
2. Create a new Render Web Service and connect the repo.
3. Set the build command to `npm install`.
4. Set the start command to `npm start`.
5. Add the production environment variables above.
6. Deploy and open the generated URL.

The app already uses `trust proxy` so secure session cookies work correctly behind hosted platforms.

## Features

- Farmer/Buyer roles with session auth
- Crop listings with MSP reference
- Order management with Razorpay payments
