# GovClear — Civic Reporting System

## Setup
1. Install MongoDB and make sure it's running
2. Run `npm install` in `/server`, `/client-citizen`, and root
3. Add your credentials to `server/.env` (see .env.example)
4. Run `node scripts/seed.js` from `/server` to populate demo data

## Run
```bash
npm run dev
```

## URLs
- Citizen Portal: http://localhost:5173
- Admin Dashboard: http://localhost:4200  
- API: http://localhost:8000/api

## Admin Login
Email: admin@govclear.gov  
Password: Admin@1234