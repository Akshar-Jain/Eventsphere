# EventSphere API Documentation 📖

Comprehensive reference for the **EventSphere** REST API backend.

- **Base URL (local)**: `http://localhost:5000/api`
- **Auth**: JWT Bearer Token (obtained via `/auth/login`)
- **Content-Type**: `application/json`

---

## 📑 Table of Contents

1. [Health Check](#-health-check)
2. [Authentication](#-1-authentication-endpoints-auth)
3. [Events](#-2-event-endpoints-events)
4. [Registrations](#-3-registration-endpoints-registrations)

---

## 🏥 Health Check

### `GET /health`
Verify backend server is running.

- **Auth**: Public

**Response `200 OK`**
```json
{
  "status": "ok",
  "timestamp": "2026-08-07T05:30:00.000Z"
}
```

---

## 🔑 1. Authentication Endpoints (`/auth`)

### `POST /auth/register`
Register a new user account.

- **Auth**: Public

**Request Body**
```json
{
  "name": "Priya Sharma",
  "email": "priya@gmail.com",
  "password": "SecurePass123!"
}
```

> `role` defaults to `"attendee"`. To create an admin, pass `"role": "admin"`.  
> The email `admin.demo@eventsphere.com` is always treated as admin regardless of role field.

**Response `201 Created`**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "96b7efe0-859d-43c0-aa15-b4e51fa520cd",
    "name": "Priya Sharma",
    "email": "priya@gmail.com",
    "role": "attendee",
    "created_at": "2026-08-07T05:00:00.000Z"
  }
}
```

**Error `400 Bad Request`**
```json
{ "error": "User already registered" }
```

---

### `POST /auth/login`
Authenticate user and receive access token.

- **Auth**: Public

**Request Body**
```json
{
  "email": "priya@gmail.com",
  "password": "SecurePass123!"
}
```

**Response `200 OK`**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "refreshToken": "v1.N2Fi...",
  "user": {
    "id": "96b7efe0-859d-43c0-aa15-b4e51fa520cd",
    "name": "Priya Sharma",
    "email": "priya@gmail.com",
    "role": "attendee",
    "created_at": "2026-08-07T05:00:00.000Z"
  }
}
```

> **Admin login**: Use `admin.demo@eventsphere.com` — the server sets `role: "admin"` automatically.

**Error `401 Unauthorized`**
```json
{ "error": "Invalid login credentials" }
```

---

### `GET /auth/me`
Retrieve the currently authenticated user's profile.

- **Auth**: Protected — `Authorization: Bearer <token>`

**Response `200 OK`**
```json
{
  "user": {
    "id": "96b7efe0-859d-43c0-aa15-b4e51fa520cd",
    "name": "Priya Sharma",
    "email": "priya@gmail.com",
    "role": "attendee",
    "created_at": "2026-08-07T05:00:00.000Z"
  }
}
```

**Error `401 Unauthorized`**
```json
{ "error": "No authorization token provided" }
```

---

## 📅 2. Event Endpoints (`/events`)

### `GET /events`
Returns all events ordered by `event_date` ascending.

- **Auth**: Public
- **Query Parameters** (all optional):

| Param | Type | Description |
|---|---|---|
| `search` | string | Case-insensitive title match |
| `category` | string | Filter by category (e.g. `Technology`, `Music`, `Sports`) |
| `city` | string | Filter by city — one of `Nagpur`, `Mumbai`, `Pune`. Omit or pass `All` to return all cities. |
| `date` | string | Show events on or after this date (`YYYY-MM-DD`) |
| `startDate` | string | Lower date bound (`YYYY-MM-DD`) — use with `endDate` |
| `endDate` | string | Upper date bound (`YYYY-MM-DD`) — use with `startDate` |

**Examples**
```
GET /api/events                          # All events
GET /api/events?city=Mumbai              # Mumbai events only
GET /api/events?city=Pune&category=Music # Pune music events
GET /api/events?search=hackathon         # Search across all cities
```

**Response `200 OK`**
```json
{
  "events": [
    {
      "id": "a6538b94-ffba-4b59-98f0-2c8368676501",
      "title": "AAGAAZ 6.0 - Annual Sports Kick-off",
      "description": "The official kick-off tournament for the university annual sports calendar.",
      "category": "Social",
      "city": "Nagpur",
      "event_date": "2024-08-21",
      "event_time": "08:30:00",
      "location": "Sports Ground, Ramdeobaba University, Nagpur",
      "capacity": 1200,
      "price": 0,
      "image_url": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=1200&q=80",
      "created_by": "00000000-0000-0000-0000-000000000000",
      "created_at": "2026-08-06T10:00:00.000Z"
    }
  ]
}
```

> **Frontend note**: The first event in the response is displayed as the **Spotlight** featured event. All other events populate the grid. The Spotlight event is excluded from the grid to avoid duplication.

---

### `GET /events/:id`
Returns full details for a single event by UUID.

- **Auth**: Public

**Response `200 OK`**
```json
{
  "event": {
    "id": "a6538b94-ffba-4b59-98f0-2c8368676501",
    "title": "AAGAAZ 6.0 - Annual Sports Kick-off",
    "description": "The official kick-off tournament...",
    "category": "Social",
    "event_date": "2024-08-21",
    "event_time": "08:30:00",
    "location": "Sports Ground, Ramdeobaba University, Nagpur",
    "capacity": 1200,
    "price": 0,
    "image_url": "https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=1200&q=80",
    "created_by": "00000000-0000-0000-0000-000000000000",
    "created_at": "2026-08-06T10:00:00.000Z"
  }
}
```

**Error `404 Not Found`**
```json
{ "error": "Event not found" }
```

---

### `POST /events`
Create a new event.

- **Auth**: Protected + **Admin Only**
- **Headers**: `Authorization: Bearer <admin_token>`

**Request Body**

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | ✅ | Event name |
| `description` | string | — | Defaults to `""` |
| `category` | string | — | Defaults to `"General"` |
| `city` | string | ✅ | Must be one of `Nagpur`, `Mumbai`, `Pune` |
| `event_date` | string | ✅ | `YYYY-MM-DD` |
| `event_time` | string | — | `HH:MM` 24h format |
| `location` | string | ✅ | Venue name / address |
| `capacity` | integer | ✅ | Max attendees (≥ 0) |
| `price` | number | — | Defaults to `0` (free) |
| `image_url` | string | — | Full URL to event image |

```json
{
  "title": "TechCrunch Mumbai Summit 2026",
  "description": "Mumbai's flagship technology summit.",
  "category": "Technology",
  "city": "Mumbai",
  "event_date": "2026-10-12",
  "event_time": "10:00",
  "location": "Jio World Convention Centre, BKC, Mumbai",
  "capacity": 800,
  "price": 0,
  "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000&auto=format&fit=crop"
}
```

**Error `400 Bad Request`** — missing city or invalid value
```json
{ "error": "city is required and must be one of: Nagpur, Mumbai, Pune." }
```

**Response `201 Created`**
```json
{
  "message": "Event created successfully",
  "event": {
    "id": "b7f2e3a1-0c12-4d56-8ef9-ab1234567890",
    "title": "UDGHOSH 7.0",
    "category": "Technology",
    "event_date": "2026-09-25",
    "event_time": "09:30:00",
    "location": "IT & CSE Complex, Ramdeobaba University, Nagpur",
    "capacity": 1000,
    "price": 0,
    "created_at": "2026-08-07T05:30:00.000Z"
  }
}
```

**Error `403 Forbidden`**
```json
{ "error": "Access denied. Admin privileges required." }
```

---

### `PUT /events/:id`
Update an existing event (partial update supported).

- **Auth**: Protected + **Admin Only**
- **Headers**: `Authorization: Bearer <admin_token>`

**Request Body** — any subset of event fields

| Field | Type | Validation |
|---|---|---|
| `title` | string | — |
| `description` | string | — |
| `category` | string | — |
| `city` | string | If provided, must be `Nagpur`, `Mumbai`, or `Pune` |
| `event_date` | string | `YYYY-MM-DD` |
| `event_time` | string | `HH:MM` |
| `location` | string | — |
| `capacity` | integer | Must be ≥ 0 |
| `price` | number | — |
| `image_url` | string | — |

```json
{
  "title": "UDGHOSH 7.0 – Extended",
  "city": "Nagpur",
  "capacity": 1200
}
```

**Error `400 Bad Request`** — invalid city value
```json
{ "error": "city must be one of: Nagpur, Mumbai, Pune." }
```

**Response `200 OK`**
```json
{
  "message": "Event updated successfully",
  "event": {
    "id": "b7f2e3a1-0c12-4d56-8ef9-ab1234567890",
    "title": "UDGHOSH 7.0 – Extended",
    "capacity": 1200
  }
}
```

---

### `DELETE /events/:id`
Permanently delete an event.

- **Auth**: Protected + **Admin Only**

**Response `200 OK`**
```json
{ "message": "Event deleted successfully" }
```

---

### `GET /events/:id/attendees`
List all attendees registered for a specific event.

- **Auth**: Protected + **Admin Only**

**Response `200 OK`**
```json
{
  "event": {
    "id": "a6538b94-ffba-4b59-98f0-2c8368676501",
    "title": "AAGAAZ 6.0 - Annual Sports Kick-off"
  },
  "totalAttendees": 2,
  "attendees": [
    {
      "id": "c1d2e3f4-5678-90ab-cdef-1234567890ab",
      "ticket_id": "TCKT-8F3A2B1C",
      "status": "registered",
      "registered_at": "2026-08-07T06:00:00.000Z",
      "users": {
        "id": "96b7efe0-859d-43c0-aa15-b4e51fa520cd",
        "name": "Rohan Deshmukh",
        "email": "rohan@gmail.com"
      }
    }
  ]
}
```

---

## 🎟️ 3. Registration Endpoints (`/registrations`)

### `POST /registrations`
Register the currently logged-in user for an event (supports booking 1 or more tickets).

- **Auth**: Protected
- Checks remaining capacity before registering.
- Supports booking multiple tickets via `quantity` parameter.
- Generates a unique `PASS-XXXXXX` ticket pass ID on success.

**Request Body**

| Field | Type | Required | Notes |
|---|---|---|---|
| `event_id` | string | ✅ | Target Event UUID |
| `quantity` | integer | — | Number of tickets (defaults to `1`) |

```json
{
  "event_id": "mumbai-spiderman-2026",
  "quantity": 3
}
```

**Response `201 Created`**
```json
{
  "message": "Successfully registered for event.",
  "registration": {
    "id": "c1d2e3f4-5678-90ab-cdef-1234567890ab",
    "user_id": "96b7efe0-859d-43c0-aa15-b4e51fa520cd",
    "user_email": "attendee@gmail.com",
    "event_id": "mumbai-spiderman-2026",
    "quantity": 3,
    "status": "registered",
    "ticket_id": "PASS-482910",
    "registered_at": "2026-08-08T12:00:00.000Z"
  }
}
```

**Error `400 Bad Request`**
```json
{ "error": "You are already registered for this event." }
```

**Error `400 Bad Request`** (full capacity)
```json
{ "error": "This event is at full capacity." }
```

---

### `PUT /registrations/:id/cancel`
Cancel an existing registration.

- **Auth**: Protected (ticket owner or admin)

**Response `200 OK`**
```json
{
  "message": "Registration cancelled successfully",
  "registration": {
    "id": "c1d2e3f4-5678-90ab-cdef-1234567890ab",
    "status": "cancelled",
    "ticket_id": "TCKT-8F3A2B1C"
  }
}
```

---

### `GET /registrations/my`
Get all active registrations for the logged-in user, joined with event details.

- **Auth**: Protected

**Response `200 OK`**
```json
{
  "registrations": [
    {
      "id": "c1d2e3f4-5678-90ab-cdef-1234567890ab",
      "status": "registered",
      "ticket_id": "TCKT-8F3A2B1C",
      "registered_at": "2026-08-07T06:00:00.000Z",
      "events": {
        "id": "a6538b94-ffba-4b59-98f0-2c8368676501",
        "title": "AAGAAZ 6.0 - Annual Sports Kick-off",
        "category": "Social",
        "event_date": "2024-08-21",
        "event_time": "08:30:00",
        "location": "Sports Ground, Ramdeobaba University, Nagpur",
        "capacity": 1200
      }
    }
  ]
}
```

---

### `GET /registrations/my/history`
Get past event registrations for the logged-in user (events where `event_date < today`).

- **Auth**: Protected

**Response `200 OK`**
```json
{
  "registrations": [
    {
      "id": "c1d2e3f4-5678-90ab-cdef-1234567890ab",
      "status": "registered",
      "ticket_id": "TCKT-8F3A2B1C",
      "registered_at": "2026-08-07T06:00:00.000Z",
      "events": {
        "id": "a6538b94-ffba-4b59-98f0-2c8368676501",
        "title": "AAGAAZ 6.0 - Annual Sports Kick-off",
        "event_date": "2024-08-21"
      }
    }
  ]
}
```

---

## 🔒 Auth Middleware Reference

| Middleware | Applied To | Behavior |
|---|---|---|
| `protect` | All protected routes | Validates JWT from `Authorization: Bearer <token>` header. Returns `401` if missing or invalid. |
| `adminOnly` | Admin-only routes | Checks `user.role === 'admin'`. Returns `403` if not admin. |

---

## 🗃️ Database Schema Summary

### `users`
| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key (from Supabase Auth) |
| `name` | TEXT | Display name |
| `email` | TEXT | Unique |
| `role` | TEXT | `'attendee'` or `'admin'` |
| `created_at` | TIMESTAMPTZ | Auto-set |

### `events`
| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `title` | TEXT | Event name |
| `description` | TEXT | |
| `category` | TEXT | e.g. Technology, Music, Social |
| `city` | TEXT | `'Nagpur'`, `'Mumbai'`, or `'Pune'` — DB CHECK constraint enforced |
| `event_date` | DATE | |
| `event_time` | TIME | |
| `location` | TEXT | |
| `capacity` | INTEGER | Max attendees |
| `price` | NUMERIC | `0` = Free |
| `image_url` | TEXT | Unsplash or custom URL |
| `created_by` | UUID | FK → `users.id` |
| `created_at` | TIMESTAMPTZ | |

### `registrations`
| Column | Type | Notes |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | FK → `users.id` |
| `event_id` | UUID | FK → `events.id` |
| `status` | TEXT | `'registered'`, `'checked_in'`, `'cancelled'` |
| `ticket_id` | TEXT | Unique `TCKT-XXXX` identifier |
| `registered_at` | TIMESTAMPTZ | Auto-set |

---

## 💾 Client-Side Storage Reference

| `localStorage` Key | Contents | Used By |
|---|---|---|
| `eventsphere_selected_city` | `string` (`"Nagpur"`, `"Mumbai"`, `"Pune"`) | Global city selector (CityContext, Navbar, LocationModal) |
| `eventsphere_favorites` | `string[]` of event IDs | Favourites toggle (EventsList, EventDetail) |
| `eventsphere_reviews_<eventId>` | `Review[]` JSON array | Star rating & review system (EventDetail → EventFeedback) |
| `eventsphere_token` | JWT access token string | AuthContext session persistence |

---

## ⚠️ Error Response Format

All API errors follow a consistent format:

```json
{
  "error": "Human-readable error message"
}
```

| HTTP Code | Meaning |
|---|---|
| `400` | Bad request / validation error |
| `401` | Missing or invalid JWT token |
| `403` | Authenticated but insufficient permissions (not admin) |
| `404` | Resource not found |
| `500` | Internal server error |
