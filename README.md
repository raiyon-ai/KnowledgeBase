# Segwitz KB System

## 📌 Project Overview

This is a full-stack Knowledge Base (KB) system.

* Frontend: React (Vite)
* Backend: Node.js (Express)
* Database: Supabase
* Deployment: Vercel (frontend) + Render (backend)

---

## 🚀 Live URLs

* Frontend: https://your-vercel-url.vercel.app
* Backend API: https://segwitz-kb-system.onrender.com

---

## ⚙️ Local Setup

### 1. Clone repo

git clone https://github.com/raiyon2003-cell/segwitz-kb-system.git

### 2. Backend (server)

cd server
npm install
npm start

Runs on: http://localhost:5001

---

### 3. Frontend (client)

cd client
npm install
npm run dev

Runs on: http://localhost:5173

---

## 🔑 Environment Variables

### Client (.env)

VITE_API_URL=http://localhost:5001

---

### Server (.env)

SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key

---

## 📂 Features

* Dashboard API status
* Documents list from database
* Upload section (create document)
* Edit/Delete documents
* Auth-ready API routes (`/api/me`, `/api/my-documents`)

---

## 🔐 Auth Prep

To prepare row ownership policies:

1. Open Supabase SQL Editor
2. Run `supabase/auth_prep.sql`
3. Use a signed-in user access token in `Authorization: Bearer <token>` to test:
   * `GET /api/me`
   * `GET /api/my-documents`

---

## 🛠️ Tech Stack

* React + Vite
* Node.js + Express
* Supabase
* Vercel + Render
