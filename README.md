# QuickBite Express - MERN Stack Food Delivery App

A full-stack food delivery web application built with MongoDB, Express, React, and Node.js.

**Live Demo:** https://mern-food-delivery-steel.vercel.app

## Features
- **Menu & Real-Time Filtering:** Browse dishes with instant search and category pills.
- **Shopping Cart & Checkout:** Add items, adjust quantities, and choose between Cash on Delivery (COD) or an interactive Online Payment Gateway (UPI / Card) with transaction IDs.
- **My Order History:** Logged-in users can view itemized receipts, timestamps, payment badges, and live delivery statuses.
- **JWT Role-Based Authentication:** Secure user registration and login (`admin@quickbite.com` unlocks admin privileges).
- **Admin Dashboard:** Add/delete menu items, update live order statuses, clear orders, and manage registered users.

## Tech Stack
- **Frontend:** React, Vite, Axios, CSS3 (Hosted on Vercel)
- **Backend:** Node.js, Express, JWT, bcryptjs (Hosted on Render)
- **Database:** MongoDB Atlas & Mongoose

## Local Setup
1. **Backend:** `cd backend` -> `npm install` -> configure `PORT`, `MONGO_URI`, and `JWT_SECRET` in `.env` -> `npm run dev`
2. **Frontend:** `cd frontend` -> `npm install` -> `npm run dev`
