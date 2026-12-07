# 🎨 StudioSpace (StudioSpace-Client)

**StudioSpace** is a full-stack creative workspace booking marketplace where creators can discover, filter, review, and reserve creative spaces—and studio hosts can publish listings, manage availability, and approve incoming booking requests.

## 🚀 Project Repositories / Modules

* **Frontend (`StudioSpace-Client`):** `StudioSpace-client/` (Next.js 16 App Router)
* **Backend (`StudioSpace-Server`):** `StudioSpace-server/` (Express 5 + MongoDB + Better Auth)

## 🛠️ Technologies Used

### StudioSpace-Client (Frontend)

* Next.js 16 (App Router, Turbopack)
* React 19 & TypeScript
* Tailwind CSS v4 & Shadcn UI (`@base-ui/react`)
* React Hook Form & Zod
* Better Auth (`better-auth/react` + JWT client plugin)
* Sonner Toast & Lucide Icons

### StudioSpace-Server (Backend)

* Node.js & Express.js 5
* MongoDB
* Better Auth (`@better-auth/mongo-adapter`)
* JSON Web Token (`jsonwebtoken`)

## ✨ Key Features

1. **User Authentication & Password Recovery:** Email/password registration and login, optional Google OAuth, forgot/reset password flow, and session-guarded protected pages with automatic `?next=` redirects.
2. **Explore & Search Workspaces:** Filter by unified categories, search by name/location/keyword, filter by max hourly price, and sort by featured, price, or rating.
3. **Studio Details, Gallery & Reviews:** Multi-image interactive gallery, amenities & capacity breakdown, live customer reviews with interactive star ratings, and host contact card.
4. **Availability-Aware Booking:** Date, time, and duration selection with live reserved-slot checks, instant price estimation, self-booking protection, and reservation cancellation.
5. **Host Studio & Booking Management:** Create/edit/delete studio listings with image uploads and gallery URLs, plus an incoming **Host Requests** dashboard to confirm or decline guest reservations.
6. **Dashboard & Admin Controls:** Live creator/host KPIs, role-based dashboard sidebar, and an Admin User Management view (`ADMIN_EMAILS` / role assignment).
7. **Contact & Newsletter:** Persistent contact inquiry form (`/contact`) and footer newsletter subscription.
8. **Light & Dark Themes:** Full light/dark mode support persisted in `localStorage`.

## 📁 Project Structure

```text
StudioSpace/
│
├── StudioSpace-client/   # StudioSpace-Client (Next.js frontend)
│   ├── src/
│   ├── public/
│   ├── .env.example
│   └── package.json
│
└── StudioSpace-server/   # StudioSpace-Server (Express API)
    ├── index.js
    ├── auth.js
    ├── validation.js
    ├── seed.js
    ├── .env.example
    └── package.json
```

## ⚙️ Installation & Setup

### 1. Backend Setup (`StudioSpace-Server`)

```bash
cd StudioSpace-server
npm install
cp .env.example .env
# Fill in MONGODB_URI, BETTER_AUTH_SECRET, and JWT_SECRET in .env
npm run seed   # Optional: populate sample studios
npm run dev    # Runs on http://localhost:5000
```

### 2. Frontend Setup (`StudioSpace-Client`)

Open another terminal:

```bash
cd StudioSpace-client
npm install
cp .env.example .env.local
# Fill in matching MONGODB_URI, BETTER_AUTH_SECRET, JWT_SECRET, and NEXT_PUBLIC_SERVER_URL
npm run dev    # Runs on http://localhost:3000
```

### 3. Verification Commands

```bash
# StudioSpace-Server tests
cd StudioSpace-server
npm test

# StudioSpace-Client checks
cd StudioSpace-client
npm run lint
npm run typecheck
npm test
npm run build
```

## 🔐 Environment Variables

See `StudioSpace-client/.env.example` and `StudioSpace-server/.env.example` for all supported configuration variables. Never commit `.env` or `.env.local` files containing real credentials.

---

**StudioSpace — Find Your Space. Create Your Work.**
