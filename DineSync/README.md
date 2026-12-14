# DineSync — Multi-Restaurant Discovery and Table Reservation Platform

> **New:** a React frontend lives in `frontend-react/` (Vite + Tailwind + React Router + Context API + Axios).
> Run the backend (`cd backend && npm run dev`), then `cd frontend-react && npm install && npm run dev` and open http://localhost:5173.
> Demo logins: `admin@dinesync.com / admin123`, `marco@latrattoria.com / owner123`, `customer@dinesync.com / customer123`.
> See **WALKTHROUGH.md** for the full project guide and syllabus mapping.


**DineSync** is a full-stack, multi-tenant restaurant discovery, menu management, and table reservation web application engineered from scratch for **College Evaluation 2**.

The system enables diners to discover approved restaurants, explore menus, and make conflict-free table reservations in real time. Restaurant owners can manage their culinary profile, configure dining tables, maintain dishes with image uploads, and process reservations. Platform administrators oversee platform safety through a secure verification queue.

---

## 1. Technology Stack

- **Frontend**: React (Vite), React Router, Context API, Axios, Tailwind CSS (in `frontend-react/`)
- **Backend**: Node.js, Express.js (RESTful API architecture)
- **Database**: MongoDB, Mongoose ODM
- **Authentication & Security**:
  - JSON Web Tokens (JWT) with configurable expiry
  - Password hashing via `bcryptjs` (salt rounds: 10)
  - Strict Role-Based Access Control (`customer`, `owner`, `admin`)
  - Resource Ownership Verification Middleware
  - Rate limiting on authentication routes
  - Centralized error handling and safe error masking
- **File Uploads**: Multer for restaurant logos, gallery photos, and dish images with MIME-type filtering, file size limits (5MB), and safe file naming.
- **Testing**: Jest & Supertest automated test suites covering authentication, role boundaries, menu CRUD, and table reservation conflict prevention.

> **Note**: The stack is MERN (MongoDB, Express, React, Node). No Next.js, Django, Flask, or PostgreSQL are used.

---

## 2. User Roles & Capabilities

| Role | Permissions & Workflows |
|---|---|
| **Customer** | • Browse approved restaurants with search (name, cuisine, city) and sorting<br>• View detailed restaurant profiles, operating hours, and full chef menus<br>• Check dish pricing and live availability<br>• Reserve tables by date, time slot, and guest count<br>• View personal booking history and statuses (`pending`, `confirmed`, `cancelled`, `completed`)<br>• Cancel eligible reservations with instant table release |
| **Restaurant Owner** | • Register restaurant profile with cuisine, address, hours, and price tier<br>• Upload restaurant logo and photos via Multer<br>• Submit restaurant profile for Administrator approval<br>• Configure dining tables (table identifier, guest capacity, dining zones: Indoor, Outdoor, Rooftop, Booth, Private Dining)<br>• Manage menu items (CRUD, categories, prices, dietary badges, chef specials, availability toggles)<br>• Review incoming table bookings (confirm bookings or decline with reason) |
| **Platform Administrator** | • Log in through a securely provisioned administrator account<br>• Overview platform metrics (total users, restaurants, reservations, pending count)<br>• Review pending restaurant applications in the verification queue<br>• Approve or reject restaurant registrations with detailed remarks<br>• Supervise and toggle active status for restaurant listings and user accounts |

---

## 3. Project Structure

```
DineSync/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                     # MongoDB Mongoose connection
│   │   │   └── constants.js              # Roles, statuses, categories enums
│   │   ├── models/
│   │   │   ├── User.js                   # User schema with bcrypt pre-save & methods
│   │   │   ├── Restaurant.js             # Restaurant schema with approvalStatus & hours
│   │   │   ├── RestaurantTable.js        # Dining table schema with capacity & unique index
│   │   │   ├── MenuItem.js               # Menu item schema with dietary tags & price
│   │   │   └── Reservation.js            # Reservation schema with table reference & status
│   │   ├── controllers/
│   │   │   ├── authController.js         # Register, login, getMe, updateProfile
│   │   │   ├── restaurantController.js   # Public discovery, owner profile & photo uploads
│   │   │   ├── menuController.js         # Menu item CRUD & availability toggle
│   │   │   ├── tableController.js        # Dining table configuration & capacity sync
│   │   │   ├── reservationController.js  # Booking creation, history, cancel, confirm/reject
│   │   │   └── adminController.js        # Stats, approval queue, user & listing moderation
│   │   ├── routes/
│   │   │   ├── authRoutes.js             # Rate-limited auth endpoints
│   │   │   ├── restaurantRoutes.js       # Public & owner restaurant endpoints
│   │   │   ├── menuRoutes.js             # Public menu & owner CRUD endpoints
│   │   │   ├── tableRoutes.js            # Table configuration endpoints
│   │   │   ├── reservationRoutes.js      # Booking lifecycle endpoints
│   │   │   └── adminRoutes.js            # Admin-only moderation endpoints
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js         # JWT Bearer token verification
│   │   │   ├── roleMiddleware.js         # Role checking (customer, owner, admin)
│   │   │   ├── ownershipMiddleware.js    # Restaurant & reservation ownership checks
│   │   │   ├── uploadMiddleware.js       # Multer diskStorage with mime & size limits
│   │   │   └── errorMiddleware.js        # Centralized 404 & application error handler
│   │   ├── validators/
│   │   │   ├── authValidators.js         # Sanitizes input & blocks public admin register
│   │   │   ├── restaurantValidators.js   # Validates hours, name, cuisine, address
│   │   │   ├── menuValidators.js         # Validates price, category, dietary types
│   │   │   ├── tableValidators.js        # Validates capacity (1-30) & table identifier
│   │   │   └── reservationValidators.js  # Validates date (no past dates) & time format
│   │   ├── services/
│   │   │   └── reservationService.js     # Mathematical conflict detection & table allocation
│   │   ├── utils/
│   │   │   ├── apiResponse.js            # Standardized JSON response envelope
│   │   │   └── tokenUtil.js              # JWT sign & verify helpers
│   │   ├── app.js                        # Express wiring, CORS, static uploads & frontend
│   │   └── server.js                     # Server bootstrap on PORT
│   ├── scripts/
│   │   ├── seedAdmin.js                  # Secure administrator provisioning script
│   │   └── seedData.js                   # Complete demo dataset for evaluation
│   ├── uploads/
│   │   ├── restaurants/                  # Safe diskStorage for restaurant media
│   │   └── menu/                         # Safe diskStorage for dish photos
│   ├── tests/
│   │   ├── setup.js                      # Test DB connection and cleanup
│   │   ├── auth.test.js                  # Auth, hashing, token, and role tests
│   │   ├── ownership.test.js             # Owner isolation & admin review tests
│   │   ├── menu.test.js                  # Menu CRUD & availability toggle tests
│   │   └── reservationConflict.test.js   # Table overlap & operating hour conflict tests
│   ├── .env.example
│   ├── .env
│   └── package.json
├── frontend-react/                       # React (Vite) frontend: the only UI
│   ├── index.html, vite.config.js, package.json
│   └── src/
│       ├── App.jsx                       # All routes (React Router, nested + protected)
│       ├── api/axios.js                  # Axios instance that attaches the JWT
│       ├── context/AuthContext.jsx       # Global login state (Context API)
│       ├── components/                   # Navbar, Layout, ProtectedRoute, Modal, cards...
│       └── pages/                        # Home, Login, Register, RestaurantDetails, dashboards
├── postman/
│   └── DineSync_Postman_Collection.json  # Comprehensive Postman test collection
├── .gitignore
└── README.md
```

---

## 4. Table Reservation Conflict Engine

DineSync features a conflict detection service in `backend/src/services/reservationService.js`.

### How Conflict Detection Works:
1. **Approval Verification**: The restaurant must have `approvalStatus: 'approved'` and `isActive: true`. Bookings for unapproved or inactive restaurants are rejected (HTTP 400).
2. **Operating Schedule**: The reservation date is verified against the restaurant's `daysOpen` (e.g. Wednesday through Sunday). The requested time slot is verified against operating hours (`open` and `close`). If dining duration exceeds closing time, the booking is rejected (HTTP 400).
3. **Table Allocation & Overlap Prevention**:
   - Each dining session has a configurable duration (default: 90 minutes).
   - Time window for requested booking: $[T_{\text{start}}, T_{\text{start}} + \text{duration}]$.
   - An overlap occurs with an existing active booking $[T_B, T_B + \text{duration}_B]$ if and only if:
     $$T_{\text{start}} < T_B + \text{duration}_B \quad \text{and} \quad T_B < T_{\text{start}} + \text{duration}$$
   - **Best-Fit Allocation**: If the diner does not specify a table, the system queries all active tables with `capacity >= guestCount`, sorts them in ascending order of capacity, and selects the first table with no overlapping bookings in that time interval.
   - If a specific table is requested, the system verifies its capacity and verifies that no overlapping active reservation (`pending` or `confirmed`) exists for that specific table. If booked, HTTP 409 Conflict is returned.
   - **Cancellation**: When a customer or owner cancels a reservation, its status changes to `cancelled`, instantly freeing the table for subsequent bookings.

---

## 5. Getting Started & Installation

### Prerequisites
- **Node.js**: v18.0.0 or later (Tested on Node v24.x)
- **MongoDB**: v6.0 or later running on `127.0.0.1:27017`

### Step 1: Install Dependencies
Open a terminal in the `backend/` directory:
```bash
cd backend
npm install
```

### Step 2: Environment Configuration
Create a `.env` file in `backend/` (or copy from `backend/.env.example`):
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGO_URI=mongodb://127.0.0.1:27017/dinesync

# JWT Authentication
JWT_SECRET=dinesync_super_secret_jwt_key_2026_evaluation
JWT_EXPIRES_IN=24h

# Allowed CORS Origins
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# Administrator Seed Credentials
ADMIN_NAME=Platform Administrator
ADMIN_EMAIL=admin@dinesync.com
ADMIN_PASSWORD=admin123

# Business Defaults
DEFAULT_DINING_DURATION=90
MAX_FILE_SIZE_MB=5
```

### Step 3: Seed Database (Evaluation Readiness)
To seed the complete evaluation dataset with sample restaurants, menus, tables, and reservations:
```bash
cd backend
npm run seed:demo
```

To provision only the Platform Administrator:
```bash
npm run seed:admin
```

### Step 4: Start the Server
```bash
cd backend
npm start
```
The server runs the REST API at **`http://localhost:5000/api`**.

### Step 5: Start the React Frontend
```bash
cd frontend-react
npm install
npm run dev
```
Open **`http://localhost:5173`** in the browser.

---

## 6. Demo Accounts for Evaluation

Sign in at `http://localhost:5173/login` with any of these accounts:

| Role & Style | Email | Password | Pre-configured Data |
|---|---|---|---|
| **Platform Administrator** | `admin@dinesync.com` | `admin123` | Super Admin, access to approval queue, stats, listings & users |
| **1. US Smokehouse Owner** | `jackson@texassmokehouse.com` | `owner123` | *Texas Smokehouse & BBQ Grill* (Approved, 5 tables, 6 dishes with images) |
| **2. Highway Dhaba Owner** | `gurpreet@sherepunjab.com` | `owner123` | *Sher-e-Punjab Highway Dhaba* (Approved, 5 tables, 6 dishes with images) |
| **3. Royal Indian Owner** | `priya@spicesymphony.com` | `owner123` | *Spice Symphony* (Approved, 5 tables, 6 dishes with images) |
| **4. Italian Trattoria Owner** | `marco@latrattoria.com` | `owner123` | *La Trattoria Bella* (Approved, 5 tables, 6 dishes with images) |
| **5. Japanese Sushi Owner** | `kenji@sakurabistro.com` | `owner123` | *Sakura Japanese Bistro* (Approved, 5 tables, 6 dishes with images) |
| **6. French Bistro Owner** | `antoine@frenchbistro.com` | `owner123` | *Le Petit Bistro Français* (Pending Admin Queue Review) |
| **Customer** | `customer@dinesync.com` | `customer123` | *Emily Watson* (Active dining history, pending & confirmed bookings) |
| **28 Indian restaurant owners** | `<name-slug>@dinesync.com` (e.g. `rajpura-highway-dhaba@dinesync.com`) | `owner123` | Restaurants across Punjab (Amritsar, Ludhiana, Jalandhar, Patiala, Mohali, Bathinda, Rajpura, Pathankot, Hoshiarpur, Phagwara, Chandigarh) and other Indian cities |

---

## 7. Automated Testing Suite

Automated tests are written with **Jest** and **Supertest**, executing against real database models:

```bash
cd backend
npm test
```

### Test Coverage Highlights:
- **`auth.test.js`**: Customer registration, Owner registration, blocking public Admin registration, login with valid/invalid credentials, password hashing verification, JWT token issuance, protected `/api/auth/me` route.
- **`ownership.test.js`**: Blocking customer from creating restaurants, Owner A prevented from modifying Owner B's restaurant (HTTP 403), pending restaurants hidden from public discovery, admin approval making restaurant visible.
- **`menu.test.js`**: Owner adding dish, customer blocked from menu modification, other owner blocked from modifying another restaurant's menu, public menu retrieval, dish availability toggle, deletion.
- **`reservationConflict.test.js`**: Successful booking creation at approved restaurant, booking rejected at unapproved restaurant (HTTP 400), booking rejected outside operating hours, **overlapping reservation on the same table rejected with HTTP 409 Conflict**, customer cancellation, owner confirmation.

**Results: 4 test suites passed, 24 unit/integration tests passed.**

---

## 8. Postman API Collection

A complete Postman collection is included at:
`postman/DineSync_Postman_Collection.json`

### Importing into Postman:
1. Open Postman.
2. Click **Import** &rarr; Select `postman/DineSync_Postman_Collection.json`.
3. The collection is configured with variable `baseUrl`: `http://localhost:5000/api`.
4. Login requests automatically capture and save JWT tokens (`customerToken`, `ownerToken`, `adminToken`) into collection variables.

### Key API Endpoints Summary:

#### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register customer or owner
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Authenticated user profile
- `PUT /api/auth/me` — Update user profile

#### Restaurants (`/api/restaurants`)
- `GET /api/restaurants` — Public list of approved restaurants (supports `?search=`, `?cuisine=`, `?city=`, `?sort=`)
- `GET /api/restaurants/:id` — Public single restaurant details
- `GET /api/search?q=` — Public live search suggestions (up to 5 restaurants and 5 dishes)
- `GET /api/search/cities` — Public list of cities that have restaurants (for the city dropdown)
- `GET /api/search/cuisines` — Public list of cuisines served by approved restaurants (for the cuisine filter)
- `GET /api/reviews/restaurant/:restaurantId` — Public reviews + average rating
- `POST /api/reviews/restaurant/:restaurantId` — Customer adds/updates a review (needs a confirmed booking)
- `GET /api/reservations/availability/:restaurantId?date=&guests=` — Public free/booked time slots
- `GET /api/restaurants/owner/my-restaurant` — Owner get their restaurant
- `POST /api/restaurants` — Owner create restaurant (status: `pending`)
- `PUT /api/restaurants/:id` — Owner update profile (requires ownership)
- `POST /api/restaurants/:id/media` — Multer upload for logo & gallery photos
- `POST /api/restaurants/:id/submit-approval` — Owner re-submit rejected restaurant

#### Menu Management (`/api/menu`)
- `GET /api/menu/restaurant/:restaurantId` — Public view of menu
- `POST /api/menu/restaurant/:restaurantId` — Owner create dish (Multer image upload)
- `PUT /api/menu/:id` — Owner edit dish
- `DELETE /api/menu/:id` — Owner delete dish
- `PATCH /api/menu/:id/toggle-availability` — Owner toggle dish availability

#### Seating & Tables (`/api/tables`)
- `GET /api/tables/restaurant/:restaurantId` — Owner view tables
- `POST /api/tables/restaurant/:restaurantId` — Owner add table
- `PUT /api/tables/:id` — Owner edit table
- `DELETE /api/tables/:id` — Owner delete table (checks for active future bookings)

#### Reservations (`/api/reservations`)
- `POST /api/reservations` — Customer create table reservation (runs conflict engine)
- `GET /api/reservations/my` — Customer view personal reservations
- `PATCH /api/reservations/:id/cancel` — Customer cancel reservation
- `GET /api/reservations/restaurant/:restaurantId` — Owner view incoming bookings
- `PATCH /api/reservations/:id/status` — Owner confirm or decline booking

#### Administrator (`/api/admin`)
- `GET /api/admin/stats` — System overview metrics
- `GET /api/admin/restaurants/pending` — Approval queue
- `PATCH /api/admin/restaurants/:id/review` — Approve or reject with remarks
- `GET /api/admin/restaurants` — All restaurant listings
- `PATCH /api/admin/restaurants/:id/toggle-status` — Toggle active listing
- `GET /api/admin/users` — User directory
- `PATCH /api/admin/users/:id/toggle-status` — Toggle user active status

---

## 9. Security & Architecture Checklist

- [x] **No plaintext passwords**: Hashed using `bcryptjs` with 10 salt rounds.
- [x] **JWT Token authentication**: Sent via `Authorization: Bearer <token>` header.
- [x] **Strict Role enforcement**: Customers cannot access owner or admin routes.
- [x] **Tenant data isolation**: Owners can only view and mutate their own restaurant, menu items, tables, and reservations.
- [x] **Public admin registration blocked**: Admin registration attempts through public API return HTTP 400. Admin accounts can only be provisioned via server-side seed script.
- [x] **File upload security**: Multer configured with diskStorage, MIME-type whitelisting (`image/jpeg`, `image/png`, `image/webp`), size limitation (5MB), and randomized cryptographic filenames.
- [x] **CORS & Rate Limiting**: Enabled for cross-origin requests; memory rate limiting protects authentication endpoints from brute force.
- [x] **Defensible Booking Engine**: Mathematical interval overlap detection prevents double booking of tables and enforces restaurant operating hours and seating limits.

---

## 10. Evaluation Demonstration Flow

1. **Public Discovery**:
   - Visit `http://localhost:5173/`.
   - Observe approved restaurants: *La Trattoria Bella* and *Spice Symphony*.
   - Filter by cuisine (e.g. "Indian"), city (e.g. "San Francisco"), or search keyword. Notice the pending restaurant *Sakura Bistro* is hidden from public view.
2. **Customer Reservation**:
   - Log in as Customer (`customer@dinesync.com` / `customer123`).
   - Click "View Menu & Reserve Table" on *La Trattoria Bella*.
   - Check categorized menu items, dietary tags, and prices.
   - Select tomorrow's date, dining time (e.g. 19:00), party of 2, and submit booking.
   - Notice instant conflict validation and confirmation modal.
   - Go to "My Reservations" dashboard to view the booking and status.
3. **Owner Management**:
   - Sign in as Owner Marco (`marco@latrattoria.com` / `owner123`).
   - View the incoming reservation in "Reservations" tab. Click "✓ Confirm".
   - Switch to "Menu Items" tab & toggle availability of an item or click "+ Add New Dish" with dish image.
   - Switch to "Seating & Tables" tab to view or add tables.
4. **Admin Approval Workflow**:
   - Sign in as Admin (`admin@dinesync.com` / `admin123`).
   - Notice *Sakura Japanese Bistro* in the "Approval Queue".
   - Click "✓ Approve Restaurant".
   - Return to `http://localhost:5173/` & observe *Sakura Japanese Bistro* is now live and published to diners!
