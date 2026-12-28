# Restro — Full-Stack Restaurant & Table Reservation Platform

A modern, production-style full-stack restaurant web application featuring a polished single-page landing experience, interactive table reservation engine with anti-double-booking capacity limits, JWT authentication, diner & admin dashboards, dynamic menu & review moderation, server-side Claude AI dining concierge, dark mode, and PWA offline support.

---

## Screenshots

| Landing Page & Hero | Signature Dishes & Full Menu |
| :---: | :---: |
| ![Restro Hero](public/assets/heroBanner.png) | ![Restro Dishes](public/assets/about.png) |

| Operating Hours & Ambience | Executive Chef Showcase |
| :---: | :---: |
| ![Restro Interior](public/assets/restro-timing.png) | ![Restro Chef](public/assets/chef.png) |

> **Key Views Included:**
> - **Landing Page (`/`)**: 12 curated sections (Navbar, Hero, About, Features, Signature Dishes, Why Us, 3-Step Reservation, Opening Hours, Testimonials, FAQ, CTA Banner, Footer).
> - **Full Menu (`/menu`)**: Category tabs (`All`, `Starters`, `Mains`, `Desserts`, `Drinks`), live search, and dietary filters (`Vegetarian`, `Spicy`, `Gluten-Free`).
> - **Diner Dashboard (`/my-bookings`)**: Manage reservations, reschedule date/time, or cancel bookings.
> - **Admin Suite (`/admin`)**: Overview KPIs, 7-day reservation chart, booking status moderation, menu CRUD manager, and guest review approval queue.
> - **AI Concierge Widget**: Floating assistant powered by Claude API for menu pairings and booking guidance.

---

## Tech Stack

### Frontend (`src/`)
- **Framework**: React 19 + Vite 6 + React Router DOM 7
- **Styling & Animation**: Tailwind CSS v4 (class-based Dark Mode), Framer Motion, Lucide React
- **Forms & Validation**: React Hook Form + Zod (`@hookform/resolvers`)
- **HTTP Client**: Axios (`withCredentials: true` for httpOnly cookies)
- **PWA**: Web App Manifest (`manifest.webmanifest`), Service Worker (`sw.js`), and Offline fallback (`offline.html`)

### Backend (`server/`)
- **Runtime & Framework**: Node.js + Express 4
- **Database & ORM**: PostgreSQL + Prisma ORM (with resilient in-memory fallback when no local DB is running)
- **Security**: Helmet, CORS (multi-origin via `CLIENT_URL`), `express-rate-limit`, `bcryptjs`, `jsonwebtoken` (`httpOnly` cookies), Zod request validation
- **Email & AI**: Nodemailer (SMTP confirmation emails) + Anthropic Claude API (`POST /api/ai/chat`)

### Quality & CI
- **Testing**: Vitest + React Testing Library (frontend) & Vitest + Supertest (backend API)
- **Linting & CI**: ESLint 9 + GitHub Actions (`.github/workflows/ci.yml`)

---

## Local Setup

### 1. Clone & Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
npm --prefix server install
```

### 2. Configure Environment Variables
Copy the example env files and fill in your credentials:
```bash
cp .env.example .env
cp server/.env.example server/.env
```

### 3. Setup PostgreSQL & Prisma (Neon / Supabase / Local)
Update `DATABASE_URL` in `server/.env`, then generate the Prisma client, push the schema, and run the seed script:
```bash
npm --prefix server run prisma:generate
npm --prefix server run prisma:push
npm --prefix server run prisma:seed
```
> **Demo Accounts (created by seed / fallback):**
> - **Admin**: `admin@restro.com` / `Admin@123`
> - **Diner**: `eleanor@example.com` / `User@123`

### 4. Run Development Servers
```bash
# Terminal 1 — Express Backend (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — Vite Frontend (http://localhost:5173)
npm run dev
```

### 5. Run Lint, Tests & Production Build
```bash
npm run lint
npm test
npm --prefix server test
npm run build
```

---

## REST API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & database health status |
| `GET` | `/api/bookings/availability?date=YYYY-MM-DD` | Public | Available time slots & remaining tables (closed Fridays) |
| `POST` | `/api/bookings` | Public / Auth | Create reservation with capacity check & email dispatch |
| `GET` | `/api/bookings/my-bookings` | Auth (`USER`/`ADMIN`) | Fetch logged-in user's reservations |
| `PATCH` | `/api/bookings/:id/reschedule` | Auth (Owner/Admin) | Reschedule booking date & time |
| `PATCH` | `/api/bookings/:id/cancel` | Auth (Owner/Admin) | Cancel a reservation |
| `POST` | `/api/auth/register` | Public | Register a new diner account |
| `POST` | `/api/auth/login` | Public | Sign in and receive `httpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Auth | Get authenticated user profile |
| `GET` | `/api/menu` | Public | List available dishes (supports `category`, `search`, `isVeg`, `isSpicy`, `isGlutenFree`, `signatureOnly`) |
| `GET` | `/api/reviews` | Public | List approved guest reviews |
| `POST` | `/api/reviews` | Auth | Submit a guest review (enters admin moderation queue) |
| `POST` | `/api/ai/chat` | Public (Rate-limited) | Server-side Claude AI dining concierge |
| `GET` | `/api/admin/stats` | Admin Only | KPI totals & 7-day reservation chart data |
| `GET` | `/api/admin/bookings` | Admin Only | List & filter all bookings |
| `PATCH` | `/api/admin/bookings/:id/status` | Admin Only | Update booking status (`CONFIRMED`, `PENDING`, `CANCELLED`) |
| `DELETE` | `/api/admin/bookings/:id` | Admin Only | Delete a booking record |
| `GET/POST/PUT/DELETE` | `/api/admin/menu` | Admin Only | Full menu CRUD management |
| `GET/PATCH/DELETE` | `/api/admin/reviews` | Admin Only | Approve, reject, or delete guest reviews |

---

## Step-by-Step Deployment Guide

### Step 1: Database on Neon (or Supabase)
1. Create a free project on **[Neon](https://neon.tech)** or **[Supabase](https://supabase.com)**.
2. Copy the PostgreSQL connection string (with `?sslmode=require` for Neon).
3. Push the schema and seed initial data from your local machine:
   ```bash
   # In server/.env, temporarily set DATABASE_URL to your Neon/Supabase connection string
   npm --prefix server run prisma:push
   npm --prefix server run prisma:seed
   ```

### Step 2: Backend on Render (or Railway)
1. Create a new **Web Service** on **[Render](https://render.com)** (or Railway) connected to your GitHub repo.
2. Set **Root Directory** to `server`.
3. Set **Build Command** to:
   ```bash
   npm install && npm run prisma:generate
   ```
4. Set **Start Command** to:
   ```bash
   npm start
   ```
5. Add the following **Environment Variables** in Render/Railway:
   - `NODE_ENV` = `production`
   - `PORT` = `5000` *(Render sets `PORT` automatically; keeping default or `5000` is fine)*
   - `CLIENT_URL` = `https://your-restro-app.vercel.app` *(exact Vercel URL, no trailing slash)*
   - `DATABASE_URL` = `postgresql://...` *(your Neon/Supabase connection string)*
   - `JWT_SECRET` = `<long-random-64-char-secret>`
   - `MAX_TABLES_PER_SLOT` = `5`
   - `ANTHROPIC_API_KEY` = `sk-ant-...` *(optional, enables live Claude concierge)*
   - `ANTHROPIC_MODEL` = `claude-3-5-haiku-latest`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(optional, for live booking emails)*

### Step 3: Frontend on Vercel
1. Import your GitHub repository in **[Vercel](https://vercel.com)** (Root Directory: `.`).
2. Framework Preset: **Vite** (`Build Command`: `npm run build`, `Output Directory`: `dist`).
3. Note that `vercel.json` is already included so client-side routes (`/menu`, `/login`, `/my-bookings`, `/admin`) rewrite cleanly to `/index.html`.
4. Add the following **Environment Variable** in Vercel:
   - `VITE_API_URL` = `https://your-restro-api.onrender.com/api` *(your Render/Railway service URL + `/api`)*
5. Deploy! Once Vercel assigns your final domain, verify `CLIENT_URL` in Render matches that exact domain so CORS and `httpOnly` cookies (`SameSite=None; Secure`) work in production.
