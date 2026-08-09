# EventSphere 🌐

> A modern, full-stack **Event Management Portal** built for Ramdeobaba University (RBU) — featuring digital ticket passes, role-based admin controls, a gate scanner, a review & rating system, and a beautiful dark/light UI.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS v4, Framer Motion, Lucide React Icons, React Router v6 |
| **Backend** | Node.js, Express.js, CORS, Dotenv |
| **Database & Auth** | Supabase (PostgreSQL + Auth), `@supabase/supabase-js` |
| **State / Storage** | React Context API (auth), `localStorage` (favourites, reviews) |
| **Deployment** | 100% Free Tier — Supabase DB, Vercel frontend, Render backend |

---

## ✨ Feature Overview

### 🎟️ Attendee Features
- **Spotlight + Event Grid**: A hero "Spotlight" card showcases the featured event; remaining events appear in a responsive grid.
- **🌆 Multi-City Location Switcher**: Filter events by city (`Nagpur`, `Mumbai`, `Pune`) via Navbar location switcher and clean selection modal. Persisted in `localStorage` under `eventsphere_selected_city`.
- **🎫 Multi-Ticket Quantity Booking**: Select 1 or more tickets using interactive `-` / `+` quantity controls with real-time total price calculation before booking.
- **🔒 Auth-Gated Registration**: Unauthenticated users clicking "Sign in to Book Tickets" are gracefully redirected to `/login` with an alert banner and auto-returned to their event page upon sign-in.
- **Smart Image Fallback**: Every event card uses a deterministic hash of its ID to pick a consistent fallback image from a curated pool.
- **Movie Premiere Events**: Includes special screenings like *Spider-Man: Brand New Day Premiere* (Mumbai) and *The Odyssey Movie Premiere Night* (Pune).
- **Sports Event Detection**: Events with sports-related keywords automatically receive a sports-themed hero image.
- **Event Discovery & City Filtering**: Filter events by category and city, search live across title/description/location.
- **"More Events You Might Like"**: Event Detail related events strictly match the user's selected city.
- **12-Hour AM/PM IST Timestamps**: All event dates and times are formatted in `h:mm AM/PM IST` throughout the app.
- **Event Detail & Admission View**: Full event overview — date/time (IST), venue, capacity metrics, organizer badge, and dynamic admission pricing (e.g., `₹350` or `Free`).
- **Instant Digital Pass**: Free-of-payment booking flow generating a unique `PASS-XXXXXX` digital ticket pass displaying attendee name and ticket quantity.
- **My Events Dashboard**: Tabbed view for active upcoming passes and past event history; cancel registrations in one click.
- **❤️ Favourite Events**: Heart toggle on every card and detail page, stored in `localStorage`.
- **⭐ Rate & Review**: Star rating + comment submission system for past events.
- **Share Event**: Copy-to-clipboard share button on every card and detail page.

### 🛡️ Admin & Organizer Features
- **Admin Dashboard**: Live platform metrics — Total Events, Upcoming, Completed, Total Capacity.
- **🏷️ Price & City Management**: Admins can edit or set ticket prices (`Free` or custom ₹ values) and assign cities (`Nagpur`, `Mumbai`, `Pune`) with 1-click price shortcuts (`Free (₹0)`, `₹150`, `₹300`, `₹500`).
- **Instant Persistence Layer**: `LOCAL_EVENT_OVERRIDES` backend layer guarantees price, date, and detail edits update instantly across the entire platform.
- **Event CRUD Suite**: Search, create, edit, duplicate, and delete events with full field editing and price column badges.
- **Attendee Roster**: Per-event attendee list with names, emails, Ticket IDs, and registration timestamps.
- **🔑 Gate Scanner**: Passcode-protected QR/Ticket scanner page for validating attendee passes at the event gate.
- **Admin Detection**: Users logging in as `admin.demo@eventsphere.com` automatically receive admin privileges.
- **Role-Based Protection**: Backend `protect` + `adminOnly` middleware; frontend `AdminRoute` guards.

### 🌙 UI / UX
- **BorderBeamPanel Tuning**: Softened spring physics (`stiffness: 14`, `damping: 15`, `hoverSpeed: 95`) for a subtle, natural hover effect.
- **Dark / Light Mode Toggle**: Full theme switching between primary navy dark palette and clean light mode.
- **Responsive Design**: Mobile-first layout with a collapsible navigation menu.
- **Micro-animations**: Framer Motion page transitions and smooth hover animations.
- **No Paid Services**: Built entirely on free-tier infrastructure.

---

## 📁 Project Structure

```
EventSphere/
├── server/
│   ├── config/
│   │   └── supabase.js                  # Supabase client initialisation
│   ├── controllers/
│   │   ├── auth.controller.js           # Register, Login, GetMe
│   │   ├── events.controller.js         # Event CRUD & attendee roster
│   │   └── registrations.controller.js  # Register, cancel, my-registrations
│   ├── middleware/
│   │   └── auth.middleware.js           # JWT protect & adminOnly guards
│   ├── routes/
│   │   ├── health.routes.js             # GET /api/health
│   │   ├── auth.routes.js               # /api/auth/*
│   │   ├── events.js                    # /api/events/*
│   │   └── registrations.js            # /api/registrations/*
│   ├── schema.sql                       # PostgreSQL DDL (users, events, registrations)
│   ├── rls.sql                          # Row Level Security & auto-sync trigger
│   ├── index.js                         # Express entry point (port 5000)
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/                         # Axios service clients
│   │   │   ├── auth.js
│   │   │   ├── events.js
│   │   │   └── registrations.js
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Top nav with city switcher & dark/light toggle
│   │   │   ├── LocationModal.jsx        # 🌆 Multi-city selection modal (Nagpur, Mumbai, Pune)
│   │   │   ├── Footer.jsx
│   │   │   ├── AdminLayout.jsx          # Admin sidebar wrapper
│   │   │   ├── ProtectedRoute.jsx       # Auth & Admin route guards
│   │   │   ├── TicketView.jsx           # Digital pass ticket modal (shows quantity)
│   │   │   ├── EventFeedback.jsx        # ⭐ Star rating & review system
│   │   │   ├── NotificationBell.jsx     # In-app notification bell
│   │   │   ├── LoadingSpinner.jsx
│   │   │   └── PageTransition.jsx       # Framer Motion route wrapper
│   │   ├── context/
│   │   │   ├── AuthContext.jsx          # Global auth state (JWT + user profile)
│   │   │   └── CityContext.jsx          # 🌆 Global selected city state
│   │   ├── pages/
│   │   │   ├── EventsList.jsx           # Spotlight + grid discovery page
│   │   │   ├── EventDetail.jsx          # Event detail, registration & reviews
│   │   │   ├── MyEvents.jsx             # Attendee ticket & pass management
│   │   │   ├── Login.jsx
│   │   │   ├── NotFound.jsx             # 404 page
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── AdminEvents.jsx
│   │   │       ├── AdminEventAttendees.jsx
│   │   │       └── AdminTicketScanner.jsx  # 🔑 Passcode-protected gate scanner
│   │   ├── utils/
│   │   │   └── dateUtils.js             # IST date/time formatting (12-hr AM/PM)
│   │   ├── App.jsx
│   │   ├── index.css                    # Global styles + light/dark theme overrides
│   │   └── main.jsx
│   ├── vite.config.js                   # Vite config + /api proxy to :5000
│   └── package.json
├── README.md
└── API_DOCS.md
```

---

## 🚀 Local Setup & Installation

### 1. Prerequisites
Before getting started, make sure you have the following installed on your machine:
- **Node.js** (v18 or higher) — [Download Node.js](https://nodejs.org)
- **Git** — [Download Git](https://git-scm.com)

> 🗄️ **No Supabase account needed!** This project uses a pre-configured demo database — no signup required, just copy the values below.

---

### Step 1 — Open Command Prompt
Open a terminal on your computer using either of these methods:
- **Option A (Windows Command Prompt)**: Press `Win + R` on your keyboard, type `cmd`, and press `Enter`.
- **Option B (VS Code Terminal)**: Open VS Code, and click **Terminal** → **New Terminal** from the top menu.

---

### Step 2 — Clone the Repository
In your command prompt window, clone the repository and navigate into the project directory:

```cmd
git clone https://github.com/Akshar-Jain/Eventsphere.git
cd Eventsphere
```

---

### Step 3 — Backend Setup (Terminal 1)
1. Navigate into the `server` folder and install dependencies:
   ```cmd
   cd server
   npm install
   ```

2. Create the `server/.env` file directly from Command Prompt by running:
   ```cmd
   (
   echo PORT=5000
   echo SUPABASE_URL=https://hsygqtygxdvagfxctbuy.supabase.co
   echo SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzeWdxdHlneGR2YWdmeGN0YnV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwMDc0MDEsImV4cCI6MjEwMTU4MzQwMX0.CVDmZURQK49gNUwkQWcrbYXjVlFXZVzWf27J9YZskGo
   echo JWT_SECRET=your_jwt_secret_string
   ) > .env
   ```

   > 📌 **Note**: The `SUPABASE_URL` and `SUPABASE_ANON_KEY` values above are pre-filled for the demo project — just copy them as-is. `JWT_SECRET` can be any custom secret string you choose (e.g. `mysecret123`).

3. Start the backend server:
   ```cmd
   node index.js
   ```

   *(The backend server will run on `http://localhost:5000`. **Keep this terminal window open and running!**)*

---

### Step 4 — Frontend Setup (Terminal 2)
1. Open a **SECOND** Command Prompt window (do **not** close the first terminal running the backend).

2. In the new terminal window, navigate into the `client` directory:
   ```cmd
   cd Eventsphere
   cd client
   npm install
   ```

3. Create the `client/.env` file directly from Command Prompt by running:
   ```cmd
   (
   echo VITE_SUPABASE_URL=https://hsygqtygxdvagfxctbuy.supabase.co
   echo VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzeWdxdHlneGR2YWdmeGN0YnV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwMDc0MDEsImV4cCI6MjEwMTU4MzQwMX0.CVDmZURQK49gNUwkQWcrbYXjVlFXZVzWf27J9YZskGo
   ) > .env
   ```

   *(These values point to the demo database — copy them exactly as shown above.)*

4. Start the frontend development server:
   ```cmd
   npm run dev
   ```

   *(The frontend server will run on `http://localhost:5173`)*

---

### Step 5 — Open the Application
Open your web browser (Chrome, Edge, Firefox, etc.) and visit:

👉 **[http://localhost:5173](http://localhost:5173)** 🎉

---

### ❓ Troubleshooting

#### `Error: supabaseUrl is required.`
- **Cause**: The `.env` file is missing from your `server/` directory, or `SUPABASE_URL` is empty/missing inside `.env`.
- **Solution**: Ensure `server/.env` exists and contains valid `SUPABASE_URL` and `SUPABASE_ANON_KEY` values (see Step 3 above).

#### `Port 5000 is already in use`
- **Cause**: Another process or background server is already running on port 5000.
- **Solution**: Close any previous terminal window running `node index.js`, or change `PORT=5000` to another port in `server/.env`.

#### `'vite' is not recognized as an internal or external command`
- **Cause**: Dependencies were not installed in the `client` folder.
- **Solution**: Open the frontend terminal window, navigate to the `client/` directory (`cd client`), and run `npm install`.

---

## 🔐 Default Admin Access

Log in with the following credentials to access the Admin Panel:

| Field | Value |
|---|---|
| Email | `admin.demo@eventsphere.com` |
| Role | Admin (auto-detected) |

> The admin panel is accessible at `/admin` after login.

---

## 🌐 Deployment (Free Tier)

| Service | Platform | Notes |
|---|---|---|
| **Database** | [Supabase](https://supabase.com) | Free PostgreSQL tier |
| **Backend API** | [Render](https://render.com) or [Railway](https://railway.app) | Set env vars: `PORT`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `JWT_SECRET` |
| **Frontend** | [Vercel](https://vercel.com) or [Netlify](https://netlify.com) | Build cmd: `npm run build` · Output: `dist` · Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

---

## 🧠 Architecture Notes

- **Favourites**: Stored in `localStorage` under key `eventsphere_favorites` as an array of event IDs.
- **Reviews**: Stored in `localStorage` per event under `eventsphere_reviews_<eventId>`. Each completed event is seeded with a unique subset of reviews from a 20-entry pool, selected deterministically via the event's UUID hash.
- **Image Strategy**: `event.image_url` from Supabase is used as the primary image. If it fails to load or is null, a `getRandomImage(id)` hash function picks a consistent fallback from a curated 7-image Unsplash pool. Sports events override both with a dedicated sports image.
- **Admin Detection**: The email `admin.demo@eventsphere.com` is matched on login to grant `role: "admin"` without any additional role setup required.
- **IST Formatting**: All times are converted to IST (`+05:30`) and displayed in 12-hour AM/PM format via `dateUtils.js`.
