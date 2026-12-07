# Appointment Booking API

Base URL: `http://localhost:3000/api`

## Setup

```bash
npm install
npm run seed:providers
npm run seed:slots
npm run dev
npm test
```

`.env`:

```
MONGO_URI=mongodb://localhost:27017/appointments
JWT_SECRET=your-secret
```

## Authentication

Login and register return a JWT and also set it as a `token` cookie. Send it on protected routes as either:

```
Authorization: Bearer <token>
```

or the `token` cookie.

Roles: `user`, `provider`, `admin`.

## Error format

Every error response uses the same shape:

```json
{ "message": "Validation failed", "errors": [{ "location": "body", "field": "slotId", "message": "slotId is required" }] }
```

`errors` is only present when there are field-level details.

| Status | Meaning |
|---|---|
| 400 | Validation failed, malformed JSON, invalid ObjectId, past date |
| 401 | Missing, invalid or expired token; wrong credentials |
| 403 | Logged in but not allowed (wrong role, not the owner) |
| 404 | Resource or route not found |
| 409 | Conflict: slot already booked, email already registered, deleting a booked slot |
| 500 | Unexpected server error |

---

## Auth

### POST `/auth/register`

Body:

```json
{ "name": "Alice", "email": "alice@example.com", "password": "password123" }
```

Rules: `name` 2–50 chars, valid `email`, `password` 6–128 chars.

`201`:

```json
{
  "message": "User registered successfully",
  "token": "<jwt>",
  "user": { "id": "...", "name": "Alice", "email": "alice@example.com", "role": "user" }
}
```

Errors: `400` validation, `409` user already exists.

### POST `/auth/login`

Body:

```json
{ "email": "alice@example.com", "password": "password123" }
```

`200`:

```json
{ "message": "User logged in successfully", "token": "<jwt>", "user": { "id": "...", "role": "user" } }
```

Errors: `400` validation, `401` invalid email or password.

### GET `/auth/me` (auth)

`200`: `{ "user": { ... } }`

### POST `/auth/logout`

Clears the `token` cookie. `200`: `{ "message": "User logged out successfully" }`

---

## Slots (provider or admin)

### POST `/slots`

Body:

```json
{ "date": "2026-12-20", "startTime": "10:00", "endTime": "11:00" }
```

Rules: `date` ISO date, not in the past; times `HH:mm` (24h); `endTime` after `startTime`; start must be in the future.

`201`: `{ "message": "Slot created successfully", "slot": { ... } }`

Errors: `400`, `401`, `403`.

### GET `/slots`

Returns the logged-in provider's slots.

`200`: `{ "message": "Slots retrieved successfully", "slots": [ ... ] }`

### DELETE `/slots/:slotId`

Errors: `400` invalid id, `403` not your slot, `404` not found, `409` slot is booked.

`200`: `{ "message": "Slot deleted successfully" }`

---

## Bookings (auth)

### POST `/bookings` (role `user`)

Body:

```json
{ "slotId": "65a1b2c3d4e5f6a7b8c9d0e1" }
```

The slot is claimed atomically, and a unique index on `Booking.slot` guarantees at most one booking per slot, even under concurrent requests.

`201`:

```json
{
  "message": "Slot booked successfully",
  "booking": { "_id": "...", "slot": "...", "user": "...", "status": "confirmed" }
}
```

Errors: `400` invalid/missing `slotId` or slot in the past, `403` not a `user` or own slot, `404` slot not found, `409` slot already booked.

Example:

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"slotId":"65a1b2c3d4e5f6a7b8c9d0e1"}'
```

### GET `/bookings`

Returns the logged-in user's bookings, with `slot` populated.

`200`: `{ "message": "Bookings retrieved successfully", "bookings": [ ... ] }`

### DELETE `/bookings/:bookingId`

Cancels the booking and frees the slot. Only the user who made the booking can cancel it.

`200`: `{ "message": "Booking cancelled successfully" }`

Errors: `400` invalid id, `403` not your booking, `404` booking not found.

---

## Tests

`npm test` runs Jest + Supertest against an in-memory MongoDB (your real database is never touched). Suites in `tests/`:

| File | Covers |
|---|---|
| `auth.test.js` | register, duplicate email, validation, login, wrong password, `/me`, missing/invalid token |
| `booking.test.js` | booking, validation, past slot, roles, double booking (sequential + concurrent), DB unique index, cancellation, ownership |
| `errors.test.js` | unknown route 404, malformed JSON 400 |
