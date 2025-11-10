# WhatsApp Link Manager (Upgraded)

This project is a Vite + React frontend with:
- Firebase Authentication (Google sign-in) and Firestore to save user templates.
- A serverless API endpoint to shorten links via Bitly (expects BITLY_TOKEN env var).
- .gitattributes to normalize line endings to LF.

## Setup

1. Install dependencies
   npm install

2. Firebase setup:
   - Create a Firebase project and enable Authentication (Google) and Firestore.
   - Add a web app and copy the config values.
   - Create a `.env` file in project root with:
     VITE_FIREBASE_API_KEY=...
     VITE_FIREBASE_AUTH_DOMAIN=...
     VITE_FIREBASE_PROJECT_ID=...
     VITE_FIREBASE_STORAGE_BUCKET=...
     VITE_FIREBASE_MESSAGING_SENDER_ID=...
     VITE_FIREBASE_APP_ID=...
     VITE_DEFAULT_PHONE=14433339942

3. Bitly setup (optional, for short links):
   - Create a Bitly account and generate a Generic Access Token.
   - Set environment variable `BITLY_TOKEN` in your deployment platform (Vercel/Netlify).

4. Deploy to Vercel:
   - Push to GitHub.
   - Create a new Vercel project and link the repo.
   - Add Vercel Environment Variables (same as `.env` above plus BITLY_TOKEN).
   - Deploy.

## Local development
npm run dev

## API
POST /api/shorten
{ "long_url": "https://wa.me/..." }

Response:
{ "link": "https://bit.ly/..." }

