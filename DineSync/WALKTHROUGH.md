# DineSync: Complete Project Walkthrough

A guide for presenting DineSync, a MERN stack project for **24CAI0303 Back End Engineering**.

---

## 1. What is DineSync?

DineSync is a website where people find restaurants and book a table online.

There are **three kinds of users (roles)**:

| Role | What they can do |
|---|---|
| **Customer** | Search restaurants, view menus, book a table, see and cancel their bookings |
| **Restaurant Owner** | Create a restaurant profile, add menu items with photos, add tables, confirm or decline bookings |
| **Admin** | Approve or reject new restaurants, see platform stats, block or unblock users and restaurants |

**The flow, in one line:** an owner registers and creates a restaurant. The admin approves it. Customers can now see it and book a table. The owner confirms the booking.

**Tech stack (MERN):**
- **M**ongoDB: the database (with Mongoose)
- **E**xpress.js: the backend REST API
- **R**eact: the frontend (built with Vite, styled with Tailwind CSS)
- **N**ode.js: runs the backend

---

## 2. Folder Structure

```
DineSync/
├── backend/                  ← Node + Express + MongoDB API
│   ├── .env.example          ← copy to .env (settings and secrets)
│   ├── package.json
│   ├── scripts/
│   │   ├── seedData.js       ← fills the database with demo data
│   │   ├── indianRestaurants.js ← data for 28 extra Indian restaurants (Punjab + other cities)
│   │   └── seedAdmin.js      ← creates only the admin account
│   ├── src/
│   │   ├── server.js         ← starts the server (entry point)
│   │   ├── app.js            ← Express app: middleware + routes
│   │   ├── config/           ← db.js (MongoDB connection), constants.js
│   │   ├── models/           ← Mongoose schemas: User, Restaurant, MenuItem, RestaurantTable, Reservation
│   │   ├── routes/           ← URL → controller mapping
│   │   ├── controllers/      ← the logic for each API
│   │   ├── middleware/       ← auth (JWT), role check, ownership, Multer upload, error handler
│   │   ├── validators/       ← input validation middleware
│   │   ├── services/         ← reservationService.js (table conflict checking)
│   │   └── utils/            ← token helper, standard JSON response helper
│   ├── tests/                ← Jest + Supertest API tests
│   └── uploads/              ← images uploaded through Multer (created automatically)
│
├── frontend-react/           ← NEW React frontend (Vite + Tailwind)
│   ├── .env.example          ← VITE_API_URL=http://localhost:5000
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx          ← entry: BrowserRouter + AuthProvider + App
│       ├── App.jsx           ← all routes
│       ├── index.css         ← Tailwind import + reusable classes
│       ├── api/axios.js      ← Axios instance, adds the JWT to requests
│       ├── context/AuthContext.jsx  ← global login state (Context API)
│       ├── context/ThemeContext.jsx ← light / dark mode state (Context API + useEffect + localStorage)
│       ├── utils/helpers.js  ← small helper functions (dates, prices, images)
│       ├── components/       ← reusable pieces: Navbar, Layout, ProtectedRoute, Loader, Alert, Modal, StatCard, StatusBadge, RestaurantCard, ThemeToggle, SearchDropdown, CityDropdown, RatingBadge, StarInput, ReviewsSection, TimeSlotPicker
│       └── pages/
│           ├── Home.jsx, Login.jsx, Register.jsx, RestaurantDetails.jsx, CustomerDashboard.jsx, NotFound.jsx
│           ├── owner/        ← OwnerLayout + Reservations, Menu, Tables, Profile (nested routes)
│           └── admin/        ← AdminLayout + Overview, Restaurants, Users (nested routes)
│
└── postman/DineSync_Postman_Collection.json  ← import into Postman to test the API
```

---

## 3. How to Run It (step by step)

### What you need installed
- **Node.js** (v18 or newer) and npm. Check with `node -v` and `npm -v`.
- **MongoDB**: either install MongoDB Community Server locally, or create a free cluster on **MongoDB Atlas** and copy its connection string.
- **VS Code** (recommended) and **Postman** (for API testing).

### Step 1: Start the backend
```bash
cd backend
npm install
```
Create the `.env` file by copying the example:
```bash
# Windows (PowerShell)
copy .env.example .env
# Mac / Linux
cp .env.example .env
```
Open `.env` and check `MONGO_URI`. If you use Atlas, paste your Atlas string there. Then:
```bash
npm run seed:demo     # creates demo users, restaurants, menus, tables and bookings
npm run dev           # starts the server with nodemon on http://localhost:5000
```
You should see `MongoDB Connected` and `DineSync Server running on http://localhost:5000`.
Check it in the browser at http://localhost:5000/api/health.

> The demo data has **34 approved restaurants**: the 5 originals plus 28 Indian restaurants in Amritsar, Ludhiana, Jalandhar, Patiala, Mohali, Bathinda, Rajpura, Pathankot, Hoshiarpur, Phagwara and Chandigarh, plus Delhi, New Delhi, Mumbai, Bengaluru, Hyderabad, Jaipur, Kolkata, Chennai, Lucknow, Pune, Ahmedabad, Goa and Shimla. Each extra restaurant's owner logs in with `<restaurant-name-slug>@dinesync.com / owner123`, e.g. `rajpura-highway-dhaba@dinesync.com`.

> ⚠️ `seed:demo` **deletes everything** in the database first, then adds fresh demo data. Run it again any time to reset the demo.

### Step 2: Start the React frontend (in a second terminal)
```bash
cd frontend-react
npm install
npm run dev
```
Open **http://localhost:5173**.

(Optional) copy `frontend-react/.env.example` to `.env` if your backend runs on a different address.

### Step 3: Log in with a demo account
The login page has buttons that fill these in for you.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@dinesync.com` | `admin123` |
| Owner (Italian, approved) | `marco@latrattoria.com` | `owner123` |
| Owner (French, **pending approval**) | `antoine@frenchbistro.com` | `owner123` |
| Other owners | `jackson@texassmokehouse.com`, `gurpreet@sherepunjab.com`, `priya@spicesymphony.com`, `kenji@sakurabistro.com` | `owner123` |
| Customer | `customer@dinesync.com` | `customer123` |
| Customer 2 | `david@example.com` | `customer123` |

> If you already had a `.env` from before with `ADMIN_PASSWORD=Admin@DineSync2026!`, change it to `admin123` and run `npm run seed:demo` again.

New accounts need a password of **at least 6 characters**, nothing else (no capital letters or symbols required).

### Running the tests (optional)
With MongoDB running: `cd backend && npm test`.

---

## 4. Suggested Demo Script (5 minutes)

1. **Home page**: type "pizza" and show the live dropdown of restaurants and dishes. Then pick "Punjabi" in the cuisine filter; the list updates straight away, and the filter only lists cuisines that restaurants actually serve. *(useEffect + setTimeout debounce + Axios + controlled form)*
2. **Click a restaurant**: show the ₹ menu prices, the category filter, the star rating and the reviews section. Change the date or guests and watch the time slots update; booked slots are greyed out. *(route parameter `/restaurants/:id`, filter(), useEffect dependency array)*
3. **Try to book while logged out**: it sends you to Login. *(protected action)*
4. **Log in as Customer**: pick a free time slot and book a table for tomorrow. On *Texas Smokehouse & BBQ Grill* (where Emily has a confirmed booking) leave a ★ review and watch the rating update. A popup shows the booking reference and auto-assigned table. *(POST request, backend conflict checking)*
5. **My Bookings**: show stats and status tabs, cancel a booking. *(reduce(), conditional rendering)*
6. **Log out, log in as Owner Marco**: confirm the new booking. Add a menu item with a photo. *(Multer upload, nested routes /owner/menu)*
7. **Log in as Admin**: approve "Le Petit Bistro Français" from the queue. Log out and show that it now appears on the Home page. *(role-based protected routes)*
8. **Postman**: show a login request returning a JWT, then a protected request with `Authorization: Bearer <token>`.
9. **Try visiting `/admin` as a customer**: you get redirected. *(ProtectedRoute)*

---

## 5. Syllabus Mapping: where each topic is used

### Part A: JavaScript (Lectures 1–30)
| Topic | Where to show it |
|---|---|
| let / const, data types, operators, conditionals | Everywhere. Example: `CustomerDashboard.jsx` status checks |
| Loops (`for...of`) | `OwnerProfile.jsx`: `for (const photo of photos) data.append(...)` |
| Functions, arrow functions, default parameters | `utils/helpers.js` (`formatTime = (timeStr = '') => ...`) |
| Arrays & array methods | `.split()`, `.map()`, `.filter()`, `.join()` in `OwnerProfile.jsx` (cuisine list) |
| Higher-order functions: map / filter / reduce / sort | `map` renders every list; `filter` in menu categories; `reduce` counts bookings in `CustomerDashboard.jsx` and groups the menu in `menuController.js`; `sort` in Mongoose queries |
| Objects, destructuring, JSON | `const { name, cuisine } = restaurant` in `RestaurantCard.jsx`; `JSON.parse` / `JSON.stringify` in `AuthContext.jsx` |
| Spread / rest | `setForm({ ...form, [name]: value })`; `const { confirmPassword, ...payload } = form` in `Register.jsx` |
| Template literals | `` `/restaurants/${id}` `` in API calls |
| DOM, events, `preventDefault()` | `main.jsx` uses `document.getElementById('root')`; React's `onClick` / `onChange` / `onSubmit` are event handlers, and `e.preventDefault()` is in every form submit |
| Form validation & error messages | `validate()` in `Login.jsx` and `Register.jsx` |
| Local Storage | JWT and user saved in `AuthContext.jsx` and read in `api/axios.js`; the chosen theme is saved as `dinesync_theme` in `ThemeContext.jsx` |
| Promises, async/await, error handling | Every API call uses `try / catch / finally`; `Promise.all` in `RestaurantDetails.jsx` |
| Asynchronous JS: `setTimeout` / `clearTimeout` | `SearchDropdown.jsx` waits 300 ms after the user stops typing before calling the API (debounce) |
| Fetch API | The React app uses Axios, which does the same job as `fetch()` but adds the JWT header and parses JSON automatically (`api/axios.js`) |

### Part B: React (Lectures 31–48)
| Topic | Where to show it |
|---|---|
| Vite setup, project structure, JSX | `frontend-react/` (`vite.config.js`, `main.jsx`) |
| Functional components, reusability | `components/`: `Loader`, `Alert`, `Modal`, `StatCard`, `StatusBadge` are reused on many pages |
| Props (parent → child) | `<RestaurantCard restaurant={r} />`, `<StatCard label="..." value={...} />`, `<Alert type="error" message={error} />` |
| `useState`, multiple state variables | Every page. Example: `Home.jsx` has `restaurants`, `loading`, `error`, `filters` |
| Event handling, controlled forms | `handleChange` + `value={form.x}` in all forms |
| Conditional rendering | `loading ? <Loader/> : ...`, `{error && ...}`, Navbar shows Login or Logout |
| Lists and keys | `restaurants.map((r) => <RestaurantCard key={r._id} ... />)` |
| `useEffect`, dependency array | `ThemeContext.jsx` runs an effect with `[theme]` to add/remove the `dark` class on `<html>`; `Home.jsx` re-fetches when `appliedFilters` changes; `[]` = run once; `[id]` in `RestaurantDetails.jsx` |
| React Router: BrowserRouter, Routes, navigation | `main.jsx`, `App.jsx`, `Navbar.jsx` (`Link`, `NavLink`, `useNavigate`) |
| Route parameters | `/restaurants/:id` → `useParams()` in `RestaurantDetails.jsx` |
| Nested routes, layout components | `Layout.jsx` (navbar + `<Outlet/>`); `/owner/*` and `/admin/*` with `OwnerLayout` / `AdminLayout` |
| Protected routes | `components/ProtectedRoute.jsx` with `roles={['owner']}` |
| Context API, `useContext` | `context/AuthContext.jsx` → `useAuth()` hook; `context/ThemeContext.jsx` → `useTheme()` hook |
| Axios, loading & error states | `api/axios.js` (instance + interceptors); every page has `loading` and `error` state |
| Tailwind CSS, responsive layouts | All styling. Responsive grids like `grid sm:grid-cols-2 lg:grid-cols-3`; dark mode uses Tailwind's `dark:` prefix (see `index.css`) |
| Authentication UI | `Login.jsx`, `Register.jsx` with validation |

### Part C: Node.js & Express (Lectures 49–58)
| Topic | Where to show it |
|---|---|
| Node modules: CommonJS `require`, `path`, `fs` | `uploadMiddleware.js` uses `path` and `fs.mkdirSync` |
| NPM, package.json, Nodemon | `backend/package.json`: `npm run dev` uses **nodemon** |
| Environment variables | `.env` + `dotenv` in `server.js`; `process.env.JWT_SECRET`, `MONGO_URI` |
| Express server, routing, req/res | `app.js` mounts routers; `routes/*.js` use `express.Router()` |
| Middleware, body parsing | `express.json()` in `app.js`; custom middleware chain in each route |
| REST API, CRUD | Menu: `GET / POST / PUT / DELETE /api/menu...`; Tables likewise |
| Validation | `validators/*.js` check input and return 400 with a list of errors |
| Error-handling middleware | `middleware/errorMiddleware.js` (4 arguments `err, req, res, next`) |
| JWT authentication | `utils/tokenUtil.js` (sign/verify), `middleware/authMiddleware.js` |
| bcrypt | `models/User.js`: password hashed in `pre('save')`, checked with `comparePassword` |
| Protected routes (backend) | `authenticate` + `requireRole('owner')` in routes |
| Multer file uploads | `middleware/uploadMiddleware.js`; used for menu photos and restaurant logo/photos |
| Postman | `postman/DineSync_Postman_Collection.json` |

### Part D: MongoDB & MERN integration (Lectures 59–60)
| Topic | Where to show it |
|---|---|
| MongoDB / Atlas | `config/db.js`; set `MONGO_URI` to an Atlas string to use the cloud |
| Mongoose schemas, models, validation | `models/*.js` (`required`, `enum`, `min`, `match`) |
| Populate | `Reservation.find(...).populate('restaurant').populate('table')` in `reservationController.js` |
| CRUD operations | `create`, `find`, `findById`, `save`, `findOneAndDelete` in controllers |
| CORS | `app.js` allows `http://localhost:5173` (the React dev server) |
| Auth flow & JWT storage | Login → server returns JWT → saved in localStorage → Axios sends `Authorization: Bearer <token>` → `authenticate` middleware verifies it |

> Not in this project: lectures 50, 52 and 53 (event loop, Buffers/Streams/EventEmitter, raw `http` module) are theory or lab topics. Express is built on top of the `http` module, so you can mention that `app.listen()` creates an HTTP server internally.

---

## 6. Key Code Explained

### 6.1 How login works (end to end)

**Frontend: `Login.jsx`** calls `login()` from the context:
```jsx
const user = await login(form.email, form.password);
navigate(dashboardPath(user.role));
```

**Frontend: `AuthContext.jsx`** sends the request and saves the result:
```jsx
const login = async (email, password) => {
  const res = await api.post('/auth/login', { email, password });
  const { user: userData, token: jwt } = res.data.data;
  localStorage.setItem('dinesync_token', jwt);          // stays after refresh
  localStorage.setItem('dinesync_user', JSON.stringify(userData));
  setUser(userData);                                     // updates every component using useAuth()
};
```

**Backend: `routes/authRoutes.js`** runs a middleware chain:
```js
router.post('/login', authLimiter, validateLogin, authController.login);
```

**Backend: `authController.login`** checks the password with bcrypt and creates a JWT:
```js
const user = await User.findOne({ email }).select('+password');
const isMatch = await user.comparePassword(password);   // bcrypt.compare
const token = generateToken({ id: user._id, role: user.role });  // jwt.sign
```

### 6.2 Sending the token on every request: `api/axios.js`
```js
const api = axios.create({ baseURL: `${SERVER_URL}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dinesync_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```
An **interceptor** runs before every request, so no page has to add the token by hand.

### 6.3 Checking the token on the server: `middleware/authMiddleware.js`
```js
const token = req.headers.authorization.split(' ')[1];
const decoded = verifyToken(token);           // jwt.verify, throws if fake or expired
req.user = await User.findById(decoded.id);   // available to the next middleware/controller
next();
```
Then **`requireRole('owner')`** checks `req.user.role`, and **`requireRestaurantOwnership`** checks that the owner is editing their **own** restaurant.

### 6.4 Password hashing: `models/User.js`
```js
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```
Passwords are never stored as plain text. Even `admin123` is saved as a long hash.

### 6.5 Protected routes in React: `components/ProtectedRoute.jsx`
```jsx
const ProtectedRoute = ({ roles }) => {
  const { user, isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to={dashboardPath(user.role)} />;
  return <Outlet />;   // show the child route
};
```
Used in `App.jsx`:
```jsx
<Route element={<ProtectedRoute roles={['owner']} />}>
  <Route path="/owner" element={<OwnerLayout />}>
    <Route index element={<OwnerReservations />} />
    <Route path="menu" element={<OwnerMenu />} />
  </Route>
</Route>
```
This guards the **UI** only. The **real** security is on the backend (6.3), because anyone can call the API with Postman.

### 6.6 Fetching data with loading and error states: `Home.jsx`
```jsx
const [restaurants, setRestaurants] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');

useEffect(() => {
  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/restaurants', { params: appliedFilters });
      setRestaurants(res.data.data.restaurants);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  fetchRestaurants();
}, [appliedFilters]);   // runs again when the search filters change
```

### 6.6b Light / dark mode toggle (Context API + useEffect + localStorage)
The **🌙 Dark / ☀️ Light** button in the navbar (`components/ThemeToggle.jsx`) switches the theme. The state lives in `context/ThemeContext.jsx`:
```jsx
const [theme, setTheme] = useState(localStorage.getItem('dinesync_theme') || 'light');

useEffect(() => {
  if (theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
  localStorage.setItem('dinesync_theme', theme);   // remembered after refresh
}, [theme]);                                        // runs whenever the theme changes

const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
```
In `index.css`, `@custom-variant dark (&:where(.dark, .dark *));` tells Tailwind that `dark:` classes apply when `<html>` has the `dark` class. The reusable classes (`.card`, `.input`, `.btn-outline`) get `dark:` versions, and a short list of `.dark .bg-white { ... }` style rules gives every page dark colors without editing each component.

### 6.6c Live search dropdown (like Zomato)
Typing in the Home page search box shows matching **restaurants and dishes** in a dropdown, before you press Search.
- **Backend:** `GET /api/search?q=...` (`searchController.js`) finds approved restaurants whose name or cuisine matches, and dishes whose name matches (only from approved restaurants), 5 of each. User text is escaped before it goes into a `RegExp`.
- **Frontend:** `components/SearchDropdown.jsx` gets the typed text as a **prop** and calls the API in a `useEffect`:
```jsx
useEffect(() => {
  if (text.length < 2) return;                       // don't search for 1 letter
  const timer = setTimeout(async () => {
    const res = await api.get('/search', { params: { q: text } });
    setResults(res.data.data);
  }, 300);                                            // wait until typing pauses
  return () => clearTimeout(timer);                   // cancel if the user types again
}, [text]);
```
Results are rendered with `map()` and `key`, each as a `<Link>` to `/restaurants/:id`. The dropdown closes on Esc, on click outside (`onBlur`), or when a result is picked.

**City dropdown:** `components/CityDropdown.jsx` loads all cities once (`useEffect` with `[]`) from `GET /api/search/cities` (a MongoDB `aggregate` with `$group`). Then it uses **`filter()`** to keep cities containing the typed text and **`sort()`** to put cities that start with it first, so typing "del" shows Delhi, Delhi NCR, New Delhi. Typing a state like "punjab" lists all Punjab cities. Clicking a city fills the box and searches immediately.

### 6.6d Ratings & reviews
- **Model:** `models/Review.js` (restaurant, customer, rating 1-5, comment) with a unique index so each customer has one review per restaurant. Posting again updates it (`findOneAndUpdate` with `upsert`).
- **Rule:** `reviewController.js` only lets a customer review after one of their bookings there is **confirmed or completed** (`Reservation.exists(...)`).
- **Average rating:** after each review, a MongoDB `aggregate` with `$avg` recalculates the restaurant's `averageRating` and `reviewCount`, which are stored on the restaurant so cards can show them.
- **Frontend:** `RatingBadge` (green/amber/red "4.3 ★" badge on cards), `StarInput` (5 clickable stars), `ReviewsSection` (summary with star bars, review form, list). The average in the reviews list uses `reduce()`.

### 6.6e Time-slot picker
`GET /api/reservations/availability/:id?date=2026-12-25&guests=4` (`getAvailableSlots` in `reservationService.js`) builds 30-minute slots between opening time and closing time minus the 90-minute dining time. Each slot is checked with the **same overlap rule** used when booking (`isTimeOverlapping`): it's free if at least one big-enough table has no overlapping booking. Past times today and closed days are marked too.

`TimeSlotPicker.jsx` calls it in a `useEffect` whose dependency array is `[restaurantId, date, guests, refreshKey]`, so changing the date or guests reloads the slots. Booked slots are disabled and greyed out; the chosen slot turns orange. After a booking, `refreshKey` changes so the grid updates.

### 6.6f Rupee prices
Restaurants have a `currency` field (`INR` or `USD`). `formatPrice(price, currency)` in `utils/helpers.js` shows `₹350` or `$12.50`, and `priceLabel()` turns `$$` into `₹₹`. Owners choose the currency in their profile.

### 6.7 Controlled form with one change handler
```jsx
const [form, setForm] = useState({ email: '', password: '' });
const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

<input name="email" value={form.email} onChange={handleChange} />
```
React state is the "single source of truth" for the input's value.

### 6.8 File upload with Multer
**Frontend (`OwnerMenu.jsx`):** files must be sent as `FormData`:
```js
const data = new FormData();
Object.entries(form).forEach(([key, value]) => data.append(key, value));
if (imageFile) data.append('image', imageFile);
await api.post(`/menu/restaurant/${restaurant._id}`, data);
```
**Backend (`uploadMiddleware.js`):** Multer saves the file to `backend/uploads/menu/`, only allows JPG/PNG/WebP, and limits size to 5MB. The controller stores the path `/uploads/menu/<file>`, and `app.js` serves the folder with `express.static`.

### 6.9 Double-booking protection: `services/reservationService.js`
When a customer books, the server:
1. Checks the restaurant is approved and the time is within opening hours.
2. Finds tables big enough for the guest count.
3. For each table, checks for any existing pending/confirmed booking whose time **overlaps** (each booking lasts 90 minutes).
4. Assigns the smallest free table, or returns **409 Conflict** if none are free.

### 6.10 Central error handler: `middleware/errorMiddleware.js`
Every controller does `catch (error) { next(error); }`. Express sends the error to the middleware with **4 parameters** `(err, req, res, next)`, which turns Mongoose errors into clean JSON:
- `ValidationError` → 400 with a list of fields
- Duplicate email (`code 11000`) → 409
- Bad ObjectId (`CastError`) → 400
- Multer file too large → 400

Every response has the same shape: `{ success, message, data }` (from `utils/apiResponse.js`).

---

## 7. API Reference (short)

| Method | URL | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Sign up (customer or owner) |
| POST | `/api/auth/login` | Public | Log in, get JWT |
| GET | `/api/auth/me` | Logged in | Current user |
| GET | `/api/restaurants` | Public | List approved restaurants (`?search=&city=&cuisine=&sort=`) |
| GET | `/api/restaurants/:id` | Public | Restaurant details |
| GET | `/api/search?q=pizza` | Public | Live search suggestions: up to 5 restaurants + 5 dishes |
| GET | `/api/search/cities` | Public | Cities that have restaurants, with a count (for the city dropdown) |
| GET | `/api/search/cuisines` | Public | Cuisines served by approved restaurants, with a count (for the cuisine filter; `$unwind` + `$group`) |
| GET | `/api/reviews/restaurant/:restaurantId` | Public | Reviews, average rating and star breakdown |
| POST | `/api/reviews/restaurant/:restaurantId` | Customer | Add / update a review `{ rating: 1-5, comment }` (needs a confirmed booking) |
| GET | `/api/reservations/availability/:restaurantId?date=&guests=` | Public | 30-minute time slots marked free or booked |
| GET | `/api/restaurants/owner/my-restaurant` | Owner | My restaurant |
| POST / PUT | `/api/restaurants` / `/api/restaurants/:id` | Owner | Create / update restaurant |
| POST | `/api/restaurants/:id/media` | Owner | Upload logo and photos (Multer) |
| POST | `/api/restaurants/:id/submit-approval` | Owner | Resubmit after rejection |
| GET | `/api/menu/restaurant/:restaurantId` | Public | Menu |
| POST / PUT / DELETE | `/api/menu/...` | Owner | Manage menu items |
| PATCH | `/api/menu/:id/toggle-availability` | Owner | Sold out / available |
| GET / POST / PUT / DELETE | `/api/tables/...` | Owner | Manage tables |
| POST | `/api/reservations` | Customer | Book a table |
| GET | `/api/reservations/my` | Customer | My bookings |
| PATCH | `/api/reservations/:id/cancel` | Customer | Cancel |
| GET | `/api/reservations/restaurant/:restaurantId` | Owner | Bookings for my restaurant |
| PATCH | `/api/reservations/:id/status` | Owner | Confirm / reject / complete |
| GET | `/api/admin/stats` | Admin | Platform numbers |
| GET | `/api/admin/restaurants/pending` | Admin | Approval queue |
| PATCH | `/api/admin/restaurants/:id/review` | Admin | `{ action: 'approve' \| 'reject' }` |
| PATCH | `/api/admin/restaurants/:id/toggle-status` | Admin | Hide / show a restaurant |
| GET / PATCH | `/api/admin/users`, `/api/admin/users/:id/toggle-status` | Admin | Manage users |

---

## 8. What Changed in This Version

- **Added `frontend-react/`**, a full React rewrite of the frontend using only syllabus topics (Vite, components, props, hooks, React Router with nested and protected routes, Context API, Axios, Tailwind). The old plain HTML `frontend/` folder was removed, so React is now the only frontend, and the backend no longer serves static HTML.
- **Simple demo passwords:** `admin123`, `owner123`, `customer123` (seed scripts, README, Postman collection updated). Password rule is just "at least 6 characters".
- **Added `backend/.env.example`.** The server now prints a warning if `JWT_SECRET` is missing.
- **CORS** now allows the React dev server (`http://localhost:5173`) by default.
- **Nodemon** added: `npm run dev` now uses nodemon (Lecture 54).
- **Light / dark mode toggle** in the navbar (`ThemeContext.jsx` + `ThemeToggle.jsx`); the choice is saved in localStorage.
- **Ratings & reviews** (stars on cards, review section), a **time-slot picker** with booked slots greyed out, and **₹ prices** for Indian restaurants.
- **City dropdown** on the Home page (type "del" → Delhi) and **28 more Indian restaurants** in Amritsar, Ludhiana, Jalandhar, Patiala, Mohali, Bathinda, Rajpura, Pathankot, Hoshiarpur, Phagwara and Chandigarh, plus Delhi, New Delhi, Mumbai, Bengaluru, Hyderabad, Jaipur, Kolkata, Chennai, Lucknow, Pune, Ahmedabad, Goa and Shimla (`scripts/indianRestaurants.js`, each with 4 tables and a menu).
- **Live search dropdown** on the Home page showing matching restaurants and dishes as you type (`SearchDropdown.jsx` + new `GET /api/search`).

---

## 9. Likely Viva Questions

1. **Why React instead of plain HTML/JS?** Reusable components, state automatically updates the UI, and it is a single-page app with no full page reloads.
2. **What is the virtual DOM?** React keeps a copy of the UI in memory, compares it after a state change, and only updates the parts of the real DOM that changed.
3. **Difference between props and state?** Props come from the parent and are read-only. State belongs to the component and changes over time with `setState`.
4. **What does the dependency array in useEffect do?** `[]` means run once after the first render. `[x]` means run again whenever `x` changes. With no array, it runs after every render.
5. **Why Context API?** So the logged-in user is available on every page without passing props through every level ("prop drilling").
6. **Where is the JWT stored and why?** In localStorage, so the user stays logged in after a refresh. It is sent in the `Authorization` header.
6a. **How does the dark mode toggle work?** A `ThemeContext` holds `theme` in `useState`. A `useEffect` adds or removes the `dark` class on `<html>` and saves the choice in localStorage. Tailwind's `dark:` classes then switch the colors.
6b. **Why wait 300 ms before searching?** It's called debouncing. Without it, typing "pizza" would send 5 requests. With `setTimeout` + `clearTimeout`, only one request is sent after the user pauses.
6c. **How is the average rating kept up to date?** After every new review, an `aggregate` with `$avg` recalculates it and saves `averageRating` and `reviewCount` on the restaurant, so listing pages don't have to recount reviews.
6d. **How does the time-slot picker know which slots are booked?** The backend loads that day's pending/confirmed bookings and, for each 30-minute slot, checks if any big-enough table is free using the same overlap formula as booking: `startA < endB && startB < endA`.
7. **What's inside a JWT?** Header, payload (`id`, `role`, expiry) and signature, separated by dots. The signature uses `JWT_SECRET`, so it can't be faked.
8. **Why hash passwords with bcrypt?** If the database leaks, attackers still can't read the passwords. The salt makes the same password produce different hashes.
9. **What is middleware in Express?** A function `(req, res, next)` that runs before the controller. Examples here: `express.json`, `authenticate`, `requireRole`, validators, Multer.
10. **What is CORS?** The browser blocks requests from one origin (`localhost:5173`) to another (`localhost:5000`) unless the server allows it. The `cors` package adds the headers that allow it.
11. **What does populate do?** It replaces an ObjectId reference (like `restaurant: "65ab..."`) with the full document from the other collection.
12. **How do you prevent double booking?** See section 6.9: overlap check per table on the server.
13. **What happens if a customer opens `/admin`?** `ProtectedRoute` redirects them. Even if they call the API directly, `requireRole('admin')` returns 403.
