# CST218 Lab 15 Starter Pack — Protected Routes

This starter pack provides a minimal Express + MongoDB authentication flow using:
- bcrypt (password hashing)
- jsonwebtoken (token creation + verification)
- middleware for protected routes
- a /profile route that requires a valid token

## Setup
1. Install dependencies:
   npm install
2. Create a MongoDB Atlas cluster (or use existing) and paste your connection string into `.env`
3. Start the server:
   node server.js

## Routes
- POST /register  { email, password }
- POST /login     { email, password }  -> returns token
- GET  /profile   requires Authorization: Bearer <token>
