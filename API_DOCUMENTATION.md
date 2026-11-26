# 📘 Krishna Holidays — REST API Documentation

Comprehensive API reference for the **Krishna Holidays Travel Booking & Management System** built with **Node.js**, **Express.js**, **MongoDB**, and **JWT Authentication**.

- **Base URL**: `http://localhost:5000/api`
- **Content-Type**: `application/json`
- **Authentication**: Bearer Token in `Authorization` header (`Bearer <JWT_TOKEN>`)

---

## 📑 Table of Contents
1. [Authentication Endpoints (`/api/auth`)](#1-authentication-endpoints-apiauth)
   - [Register User/Admin](#post-apiauthregister)
   - [Login User/Admin](#post-apiauthlogin)
   - [Get Current Authenticated User](#get-apiauthme)
2. [Packages Endpoints (`/api/packages`)](#2-packages-endpoints-apipackages)
   - [Get All Packages (Search, Filter, Sort, Paginate)](#get-apipackages)
   - [Get Single Package Details](#get-apipackagesid)
   - [Create New Package (Admin Only)](#post-apipackages)
   - [Update Package (Admin Only)](#put-apipackagesid)
   - [Toggle Package Active Status (Admin Only)](#patch-apipackagesidstatus)
   - [Delete Package (Admin Only)](#delete-apipackagesid)
3. [Bookings Endpoints (`/api/bookings`)](#3-bookings-endpoints-apibookings)
   - [Create Booking (Atomic Concurrency Protected)](#post-apibookings)
   - [Get My Bookings](#get-apibookingsmy)
   - [Get Single Booking Details](#get-apibookingsid)
   - [Cancel Booking (Seat Rollback)](#patch-apibookingsidcancel)
4. [Admin Endpoints (`/api/admin`)](#4-admin-endpoints-apiadmin)
   - [Get Admin Dashboard Metrics & Analytics](#get-apiadmindashboard)
   - [Get All Bookings (Search & Status Filter)](#get-apiadminbookings)
   - [Update Booking Status & Accept Booking](#patch-apiadminbookingsidstatus)
5. [Error Handling & Standard Status Codes](#5-error-handling--standard-status-codes)

---

## 1. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
Creates a new customer or administrator account with password hashing via `bcrypt.js`.

- **Access**: Public
- **Request Body**:
```json
{
  "name": "Rohit Patel",
  "email": "rohit.patel@example.com",
  "password": "Password@123",
  "phone": "+91 98250 12345",
  "role": "user" // optional, defaults to "user" ("admin" also supported)
}
```
- **Success Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "67458129e9281a1d94b001a1",
    "name": "Rohit Patel",
    "email": "rohit.patel@example.com",
    "role": "user",
    "phone": "+91 98250 12345",
    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80"
  }
}
```
- **Error Response (`400 Bad Request`)**:
```json
{
  "success": false,
  "message": "User already exists with this email address"
}
```

---

### `POST /api/auth/login`
Authenticates credentials and returns a signed JWT token valid for 30 days.

- **Access**: Public
- **Request Body**:
```json
{
  "email": "rohit.patel@example.com",
  "password": "Password@123"
}
```
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "67458129e9281a1d94b001a1",
    "name": "Rohit Patel",
    "email": "rohit.patel@example.com",
    "role": "user",
    "phone": "+91 98250 12345"
  }
}
```
- **Error Response (`401 Unauthorized`)**:
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

---

### `GET /api/auth/me`
Retrieves the logged-in user's profile and verifies JWT session validity.

- **Access**: Private (Requires `Authorization: Bearer <token>`)
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "user": {
    "_id": "67458129e9281a1d94b001a1",
    "name": "Rohit Patel",
    "email": "rohit.patel@example.com",
    "role": "user",
    "phone": "+91 98250 12345"
  }
}
```

---

## 2. Packages Endpoints (`/api/packages`)

### `GET /api/packages`
Retrieves packages with server-side multi-parameter filtering, debounced search, sorting, and pagination.

- **Access**: Public
- **Query Parameters**:
  - `search` (string): Search text matching `title`, `destination`, or `description` (case-insensitive regex).
  - `category` (string): Filter by category (`Beach`, `Mountain`, `Honeymoon`, `Adventure`, `Luxury`, `Heritage`, `Wildlife`).
  - `minPrice` (number): Minimum price in INR (e.g. `10000`).
  - `maxPrice` (number): Maximum price in INR (e.g. `50000`).
  - `duration` (number): Maximum duration in days.
  - `availability` (`true`): Show only packages with `availableSeats > 0`.
  - `sort` (`newest` | `price-asc` | `price-desc` | `rating-desc`): Sorting order.
  - `page` (number): Page number (defaults to `1`).
  - `limit` (number): Items per page (defaults to `8`).
  - `includeInactive` (`true`): Include inactive packages (for Admin view).

- **Example Request**:
```http
GET /api/packages?search=bali&category=Honeymoon&minPrice=20000&maxPrice=80000&sort=price-asc&page=1&limit=6
```
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "total": 1,
  "page": 1,
  "totalPages": 1,
  "packages": [
    {
      "_id": "67458129e9281a1d94b002b2",
      "title": "Bali Bliss & Island Luxury Tour",
      "destination": "Bali, Indonesia",
      "category": "Honeymoon",
      "price": 34999,
      "duration": 6,
      "availableSeats": 14,
      "maxSeats": 18,
      "rating": 4.9,
      "numReviews": 82,
      "isActive": true,
      "images": [
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80"
      ]
    }
  ]
}
```

---

### `GET /api/packages/:id`
Retrieves complete details of a specific tour package, including day-wise itinerary, inclusions, and exclusions.

- **Access**: Public
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "package": {
    "_id": "67458129e9281a1d94b002b2",
    "title": "Bali Bliss & Island Luxury Tour",
    "destination": "Bali, Indonesia",
    "category": "Honeymoon",
    "price": 34999,
    "duration": 6,
    "availableSeats": 14,
    "maxSeats": 18,
    "description": "Indulge in private infinity pools, sacred water temples, Ubud monkey forest, and romantic beachfront dinners.",
    "highlights": ["Private pool villa in Ubud", "Sunset dinner cruise at Jimbaran Bay"],
    "inclusions": ["5 Nights 4-Star Resort Accommodation", "Daily Buffet Breakfast"],
    "exclusions": ["International Flights", "Personal Expenses"],
    "itinerary": [
      { "day": 1, "title": "Arrival in Denpasar", "description": "Private transfer to luxury resort." }
    ],
    "isActive": true
  }
}
```

---

### `POST /api/packages`
Creates a new tour package.

- **Access**: Private/Admin
- **Request Body**:
```json
{
  "title": "Kashmir Heavenly Paradise Valley Tour",
  "destination": "Srinagar & Gulmarg, India",
  "category": "Mountain",
  "price": 28999,
  "duration": 5,
  "availableSeats": 16,
  "maxSeats": 16,
  "description": "Shikara rides on Dal Lake and Gondola rides in Gulmarg.",
  "highlights": ["Dal Lake Shikara Ride", "Gulmarg Gondola Phase 1 & 2"],
  "images": [
    "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80"
  ]
}
```
- **Success Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "Package created successfully",
  "package": { "_id": "67458129e9281a1d94b003c3", ... }
}
```

---

### `PUT /api/packages/:id`
Updates an existing tour package.

- **Access**: Private/Admin
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Package updated successfully",
  "package": { ... }
}
```

---

### `PATCH /api/packages/:id/status`
Toggles a package between `Active` (`isActive: true`) and `Inactive` (`isActive: false`). Inactive packages are hidden from general customer listings.

- **Access**: Private/Admin
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Package activated successfully",
  "isActive": true
}
```

---

### `DELETE /api/packages/:id`
Deletes a tour package.

- **Access**: Private/Admin
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Package deleted successfully"
}
```

---

## 3. Bookings Endpoints (`/api/bookings`)

### `POST /api/bookings`
Creates a travel booking. Implements strict MongoDB atomic decrement (`$gte` + `$inc`) to guarantee zero overbooking under high concurrent loads.

- **Access**: Private/User (Admins are blocked from making bookings)
- **Request Body**:
```json
{
  "packageId": "67458129e9281a1d94b002b2",
  "numberOfPersons": 2,
  "travelDate": "2026-12-15T00:00:00.000Z",
  "contactDetails": {
    "fullName": "Rohit Patel",
    "email": "rohit.patel@example.com",
    "phone": "+91 98250 12345",
    "specialRequests": "Vegetarian meal preference on flights"
  }
}
```
- **Business Logic Validations**:
  1. Validates `packageId` exists and is `isActive: true`.
  2. Blocks admin accounts (`role === 'admin'`) from booking.
  3. Validates `numberOfPersons > 0`.
  4. Calculates `totalAmount = packagePrice * numberOfPersons` on the backend (client price is never trusted).
  5. Atomically deducts seats:
     ```javascript
     Package.findOneAndUpdate(
       { _id: packageId, isActive: true, availableSeats: { $gte: numberOfPersons } },
       { $inc: { availableSeats: -numberOfPersons } }
     );
     ```
  6. Initial booking status is set to `"Pending"` and payment status to `"Pending"`.
- **Success Response (`201 Created`)**:
```json
{
  "success": true,
  "message": "Booking request submitted successfully! Krishna Holidays admin will call you shortly to confirm your booking.",
  "booking": {
    "_id": "674591a2b9182c3f81010101",
    "user": "67458129e9281a1d94b001a1",
    "package": "67458129e9281a1d94b002b2",
    "numberOfPersons": 2,
    "packagePrice": 34999,
    "totalAmount": 69998,
    "travelDate": "2026-12-15T00:00:00.000Z",
    "status": "Pending",
    "paymentStatus": "Pending",
    "contactDetails": {
      "fullName": "Rohit Patel",
      "email": "rohit.patel@example.com",
      "phone": "+91 98250 12345",
      "specialRequests": "Vegetarian meal preference on flights"
    }
  }
}
```
- **Error Response (`400 Bad Request` - Insufficient Seats / Race Condition)**:
```json
{
  "success": false,
  "message": "Sorry, requested number of seats are no longer available. Please select fewer seats or choose another package."
}
```

---

### `GET /api/bookings/my`
Retrieves all bookings made by the currently authenticated traveller.

- **Access**: Private (User)
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "count": 1,
  "bookings": [
    {
      "_id": "674591a2b9182c3f81010101",
      "package": {
        "_id": "67458129e9281a1d94b002b2",
        "title": "Bali Bliss & Island Luxury Tour",
        "destination": "Bali, Indonesia",
        "images": [...]
      },
      "numberOfPersons": 2,
      "totalAmount": 69998,
      "travelDate": "2026-12-15T00:00:00.000Z",
      "status": "Pending",
      "paymentStatus": "Pending",
      "createdAt": "2026-11-26T08:00:00.000Z"
    }
  ]
}
```

---

### `GET /api/bookings/:id`
Retrieves single booking voucher information for the booking owner or an admin.

- **Access**: Private (Owner or Admin)
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "booking": {
    "_id": "674591a2b9182c3f81010101",
    "package": { ... },
    "user": { ... },
    "totalAmount": 69998,
    "status": "Pending"
  }
}
```

---

### `PATCH /api/bookings/:id/cancel`
Cancels a booking and automatically returns the seats back to the tour package inventory.

- **Access**: Private (Owner or Admin)
- **Business Logic**:
  1. Validates that the booking is not already `"Cancelled"`.
  2. Updates booking `status: "Cancelled"` and `paymentStatus: "Refunded"`.
  3. Atomically rolls back seats:
     ```javascript
     Package.findByIdAndUpdate(packageId, { $inc: { availableSeats: numberOfPersons } });
     ```
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Booking cancelled successfully and 2 seat(s) released back to inventory.",
  "booking": {
    "_id": "674591a2b9182c3f81010101",
    "status": "Cancelled",
    "paymentStatus": "Refunded"
  }
}
```

---

## 4. Admin Endpoints (`/api/admin`)

*All routes in this group strictly require an authenticated account with `role === "admin"`.*

### `GET /api/admin/dashboard`
Returns high-level KPI cards, revenue metrics, category inventory breakdown, and monthly trends.

- **Access**: Private/Admin
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "stats": {
    "totalUsers": 2,
    "totalPackages": 6,
    "activePackages": 6,
    "totalBookings": 1,
    "pendingBookings": 1,
    "confirmedBookings": 0,
    "cancelledBookings": 0,
    "revenue": 69998
  },
  "categoryStats": [
    { "_id": "Beach", "count": 2, "avgPrice": 27499 },
    { "_id": "Honeymoon", "count": 1, "avgPrice": 34999 },
    { "_id": "Mountain", "count": 1, "avgPrice": 22499 }
  ],
  "recentBookings": [ ... ]
}
```

---

### `GET /api/admin/bookings`
Retrieves customer booking requests with search (by customer name, email, or package title) and status filtering (`Pending`, `Confirmed`, `Cancelled`, `Completed`).

- **Access**: Private/Admin
- **Query Parameters**:
  - `search` (string): Search query.
  - `status` (`all` | `Pending` | `Confirmed` | `Cancelled` | `Completed`).
  - `page` (number): Page number.
  - `limit` (number): Limit per page.
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "total": 1,
  "page": 1,
  "totalPages": 1,
  "bookings": [
    {
      "_id": "674591a2b9182c3f81010101",
      "user": {
        "name": "Rohit Patel",
        "email": "rohit.patel@example.com",
        "phone": "+91 98250 12345"
      },
      "package": {
        "title": "Bali Bliss & Island Luxury Tour",
        "destination": "Bali, Indonesia"
      },
      "numberOfPersons": 2,
      "totalAmount": 69998,
      "travelDate": "2026-12-15T00:00:00.000Z",
      "status": "Pending",
      "paymentStatus": "Pending",
      "contactDetails": {
        "fullName": "Rohit Patel",
        "phone": "+91 98250 12345"
      }
    }
  ]
}
```

---

### `PATCH /api/admin/bookings/:id/status`
Admin Customer Verification & Acceptance workflow. Approves a booking request or changes its status.

- **Access**: Private/Admin
- **Request Body**:
```json
{
  "status": "Confirmed" // "Confirmed" | "Cancelled" | "Completed" | "Pending"
}
```
- **Business Logic**:
  - When `status` is set to `"Confirmed"`, `paymentStatus` is automatically marked as `"Paid"`.
  - When `status` is changed to `"Cancelled"`, reserved seats are automatically restored to the package.
- **Success Response (`200 OK`)**:
```json
{
  "success": true,
  "message": "Booking status updated to Confirmed successfully",
  "booking": {
    "_id": "674591a2b9182c3f81010101",
    "status": "Confirmed",
    "paymentStatus": "Paid"
  }
}
```

---

## 5. Error Handling & Standard Status Codes

All endpoints return a uniform error structure:

```json
{
  "success": false,
  "message": "Human-readable error explanation",
  "stack": "..." // included only in development mode
}
```

| HTTP Status Code | Scenario | Example Cause |
|---|---|---|
| **`400 Bad Request`** | Validation failure | Missing required fields, invalid email format, insufficient seats |
| **`401 Unauthorized`** | Authentication missing or invalid | Expired or absent Bearer JWT token |
| **`403 Forbidden`** | Role authorization failure | Normal user attempting to access Admin endpoints or Admin attempting to book |
| **`404 Not Found`** | Resource missing | Package or booking ID does not exist in MongoDB |
| **`500 Internal Error`** | Server / Database exception | Unhandled database connection or network error |
