# 🌍 Krishna Holidays — Travel Booking & Management System (MERN Stack)

A production-ready, responsive full-stack **Travel Booking & Management System** built for **Krishna Holidays** (Kalol, Gujarat, India) using the modern **MERN Stack** (MongoDB, Express.js, React 19, Node.js), powered by **TanStack Query (React Query)**, **React Hook Form**, **Yup Schema Validation**, **React Router v7**, and **Tailwind CSS v4**.

---

## Headquarters & Brand Information
- **Application Name**: **Krishna Holidays** (`KRISHNAHOLIDAYS`)
- **Official Address**: **Kalol, Gujarat, India**
- **Email Contact**: `info@krishnaholidays.com` / `contact@krishnaholidays.com`
- **Phone Helpline**: `+91 98250 12345`
- **Primary Brand Color**: `#E89520` (Warm Amber, updated UI)

---

##  Key Features

### 1. Customer Features
- **User Authentication**: JWT-based login & registration with client-side Yup validation and bcrypt password hashing.
- **Tour Exploration & Discovery**:
  - Full-bleed panoramic hero banners matching the Figma reference design.
  - Multi-parameter server-side search by destination keyword.
  - Category filtering (`Beach`, `Mountain`, `Honeymoon`, `Adventure`, `Luxury`, `Heritage`, `Wildlife`).
  - Price filter, duration filter, and seat availability toggle (`availableSeats > 0`).
  - Server-side sorting (`Newest`, `Price: Low to High`, `Price: High to Low`, `Rating: Highest`).
  - Server-side pagination.
- **Package Details & Itinerary**: Day-wise travel itinerary, highlights, inclusions, exclusions, and real-time seat status.
- **Seat Booking Engine**:
  - Uncontrolled modal form with `react-hook-form` + `yup`.
  - Dynamic price calculation (`totalAmount = packagePrice * numberOfPersons`).
  - Backend atomic concurrency check preventing overbooking.
  - Submits as **`Pending`** status awaiting admin verification.
- **Traveller Dashboard**:
  - View personal bookings and contact notes.
  - Clear booking status badges (`Awaiting Admin Call & Approval`, `Confirmed`, `Cancelled`, `Completed`).
  - Self-service booking cancellation with automatic seat rollback.
  - Printable travel booking voucher modal.

### 2. Admin Features & Workflow
- **Dedicated Admin Control Panel**:
  - **Role-Based Protection**: Admin accounts are dedicated strictly to the Admin Dashboard and are barred from creating bookings.
  - **Top KPI Cards**: Real-time counts of Total Users, Total Packages, Total Bookings, Pending Bookings, and Total Revenue (₹).
  - **Category Analytics**: Visual breakdown of packages and average price per category.
  - **Inventory Management**: Add new packages, edit existing packages, delete packages, and toggle live `Active` / `Inactive` status.
- **Admin Verification & Customer Calling Workflow**:
  - All new customer bookings enter the dashboard in **`Pending`** status.
  - Displays customer name, email, and primary contact phone number.
  - Includes **One-Click Click-to-Call Link (`tel:...`)** so admins can immediately dial customer phone numbers to verify travel details.
  - **"Accept Booking" Button**: Instantly approves the booking, transitioning status to **`Confirmed`** and payment to **`Paid`**.
  - **"Decline" Button**: Rejects invalid requests and releases reserved seats back to inventory.

---

##  Complete Tech Stack Architecture

| Layer | Technologies & Libraries | Role in Application |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19** + **Vite** | Modern client application with lightning-fast HMR |
| **Routing** | **React Router v7** (`react-router-dom`) | Declarative client-side routing & protected route guards |
| **Server State Management** | **TanStack Query v5** (`@tanstack/react-query`) | Server cache, background refetching & automated mutation invalidation |
| **Form Management** | **React Hook Form** (`react-hook-form`) | High performance, re-render minimized form state |
| **Validation Schemas** | **Yup** (`yup` + `@hookform/resolvers`) | Strict client & server input validation |
| **Styling** | **Tailwind CSS v4** (`@tailwindcss/vite`) | Responsive utility-first design with Figma color palette |
| **Icons** | **Lucide React** (`lucide-react`) | Crisp, lightweight SVG iconography |
| **Backend Framework** | **Node.js** + **Express.js** (ES Modules) | High-performance RESTful API architecture |
| **Database & ODM** | **MongoDB Atlas** + **Mongoose** | Document-based schema design with compound indexes |
| **Authentication** | **JWT (JSON Web Tokens)** + **Bcrypt.js** | Stateless bearer token authentication & password encryption |

---

## 🗄️ MongoDB Database & Schema Design

The application uses **MongoDB Atlas** via Mongoose ODM. Schemas are defined in `Backend/Models/`:

### 1. `User` Schema (`Backend/Models/User.js`)
- `name` (String, required, trimmed)
- `email` (String, required, unique, lowercase, indexed)
- `password` (String, required, min 6 characters, hashed using `bcrypt.js` with salt rounds = 10)
- `role` (String, enum: `["user", "admin"]`, default: `"user"`)
- `phone` (String, required) — used for admin booking verification calls
- `avatar` (String, default fallback avatar URL)
- Methods: `matchPassword(enteredPassword)` compares candidate password with hashed hash.

### 2. `Package` Schema (`Backend/Models/Package.js`)
- `title` (String, required, indexed)
- `destination` (String, required, indexed)
- `category` (String, required, enum: `["Beach", "Mountain", "Honeymoon", "Adventure", "Luxury", "Heritage", "Wildlife"]`)
- `price` (Number, required, min: 0) — cost per person
- `duration` (Number, required, min: 1) — duration in days
- `availableSeats` (Number, required, min: 0) — live inventory seat count
- `maxSeats` (Number, required)
- `description` (String, required)
- `highlights` ([String])
- `inclusions` ([String]), `exclusions` ([String])
- `itinerary` ([{ day: Number, title: String, description: String }])
- `images` ([String], required)
- `isActive` (Boolean, default: `true`, indexed)
- `rating` (Number, default: 4.8), `numReviews` (Number, default: 0)
- Indexes: Compound text search index on `{ title: "text", destination: "text", description: "text" }`.

### 3. `Booking` Schema (`Backend/Models/Booking.js`)
- `user` (ObjectId &rarr; `User`, required, indexed)
- `package` (ObjectId &rarr; `Package`, required, indexed)
- `numberOfPersons` (Number, required, min: 1)
- `packagePrice` (Number, required) — frozen snapshot price at time of booking
- `totalAmount` (Number, required) — calculated on backend (`packagePrice * numberOfPersons`)
- `travelDate` (Date, required)
- `status` (String, enum: `["Pending", "Confirmed", "Cancelled", "Completed"]`, default: `"Pending"`, indexed)
- `paymentStatus` (String, enum: `["Pending", "Paid", "Refunded"]`, default: `"Pending"`)
- `contactDetails` (`{ fullName, email, phone, specialRequests }`) — primary traveller details for admin phone verification
- `createdAt`, `updatedAt` (Timestamps)

---

## ⚡ Concurrency & Race Condition Guarantee

To solve the critical challenge of simultaneous bookings on the last available seats (`availableSeats < 0`), the application relies on an atomic MongoDB conditional decrement operation:

```javascript
// Backend/Controllers/bookingController.js
const updatedPackage = await Package.findOneAndUpdate(
  {
    _id: packageId,
    isActive: true,
    availableSeats: { $gte: numberOfPersons } // 🔒 Atomic condition check
  },
  {
    $inc: { availableSeats: -numberOfPersons }   // ⚡ Atomic decrement
  },
  { returnDocument: "after" }
);

if (!updatedPackage) {
  return res.status(400).json({
    success: false,
    message: "Sorry, requested number of seats are no longer available. Please select fewer seats or choose another package."
  });
}
```

### Cancellation Seat Rollback
When a traveller or admin cancels a booking, seats are returned to the pool atomically:
```javascript
await Package.findByIdAndUpdate(booking.package, {
  $inc: { availableSeats: booking.numberOfPersons }
});
```

---

## API Documentation Reference

Comprehensive API documentation with full request and response payloads, status codes, query parameters, and authentication rules is available in:

 **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)**

### Summary of Endpoints:

| Category | Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register user/admin with bcrypt hashing |
| **Auth** | `POST` | `/api/auth/login` | Public | Authenticate and return 30-day JWT token |
| **Auth** | `GET` | `/api/auth/me` | Protected | Verify active session & retrieve profile |
| **Packages** | `GET` | `/api/packages` | Public | Filter, search, sort, and paginate packages |
| **Packages** | `GET` | `/api/packages/:id` | Public | Retrieve package details and full itinerary |
| **Packages** | `POST` | `/api/packages` | Admin | Create a new tour package |
| **Packages** | `PUT` | `/api/packages/:id` | Admin | Update tour package details |
| **Packages** | `PATCH` | `/api/packages/:id/status` | Admin | Toggle package between Active and Inactive |
| **Packages** | `DELETE`| `/api/packages/:id` | Admin | Delete package from database |
| **Bookings** | `POST` | `/api/bookings` | Protected (User) | Book seats with atomic concurrency guarantee |
| **Bookings** | `GET` | `/api/bookings/my` | Protected (User) | Get bookings made by the current user |
| **Bookings** | `GET` | `/api/bookings/:id` | Protected | Get single booking receipt and voucher |
| **Bookings** | `PATCH` | `/api/bookings/:id/cancel` | Protected | Cancel booking and release seats back |
| **Admin** | `GET` | `/api/admin/dashboard` | Admin | Dashboard KPIs, revenue, and category breakdown |
| **Admin** | `GET` | `/api/admin/bookings` | Admin | Search bookings, view customer phones, filter status |
| **Admin** | `PATCH` | `/api/admin/bookings/:id/status` | Admin | Accept booking (`Confirmed` + `Paid`) or update status |

---

##  Environment Variables Setup

Create a `.env` file inside the `Backend/` directory (or use `.env.example` as a template):

```env
PORT=5000
MONGO_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/travelbooking?retryWrites=true&w=majority
JWT_SECRET=supersecretjwtkey_krishnaholidays_2026_!@#$
JWT_EXPIRE=30d
NODE_ENV=development
```

---

## Step-by-Step Setup & How to Run

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB Atlas** cluster connection string or local MongoDB instance

### 1. Database Seeding (Starts Clean with 0 Bookings)
```bash
cd Backend
npm install
npm run seed
```
*Note: Seeding populates default Admin/User accounts and 6 curated tour packages, while leaving bookings clean at 0 so you can test placing requests from scratch.*

### 2. Start the Backend Server (Port 5000)
```bash
cd Backend
npm run dev
# Server runs at http://localhost:5000
```

### 3. Start the Frontend Application (Port 5173)
```bash
cd Frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173
```

### 4. Run Automated Concurrency & Business Logic Tests
A dedicated 12-test automated runner tests JWT auth, search filters, seat concurrency, and cancellation rollback:
```bash
cd Backend
node test-runner.js
# Output: 12 PASSED | 0 FAILED
```

---

## 🔑 Demo Login Credentials

Demo buttons on the login page allow 1-click credential autofill:

| Account Type | Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@travelworld.com` | `Admin@123` | Access Admin Dashboard, inventory CRUD, customer phone verification & booking approval |
| **Customer** | `rohit@example.com` | `Rohit@123` | Search, filter, view details, book tours & view traveller dashboard |
| **Customer 2** | `jay@example.com` | `Jay@123` | Additional customer account for multi-user booking tests |

---

## 📸 Screenshots Directory

Major page screenshots and verification captures are organized in the [`screenshots/`](./screenshots) folder:
- **`01_home_page.png`**: Homepage hero, search bar, services & featured tours.
- **`02_tours_listing_page.png`**: Multi-parameter search, category pills & tour cards.
- **`03_package_details_page.png`**: Gallery, itinerary, and booking reservation modal.
- **`04_login_and_register.png`**: Figma 2-column authentication with demo fill buttons.
- **`05_user_dashboard.png`**: Traveller bookings, status badges & printable voucher.
- **`06_admin_dashboard_kpis.png`**: Real-time KPI stats & package inventory CRUD.
- **`07_admin_bookings_verification.png`**: Customer calling workflow with click-to-call link & "Accept Booking" buttons.

---

## 📱 Responsive Layout Verification

Tested across responsive breakpoints matching Figma specifications:
- **Desktop (1440px)**: 4-column tour card grid, multi-column admin table with direct phone actions, expansive side-by-side about layout.
- **Tablet (768px)**: 2-column package grid, horizontal scrolling tables with sticky action buttons, stacked filter controls.
- **Mobile (390px)**: 1-column cards, full touch-friendly modals, hamburger navigation menu, responsive click-to-call buttons.
