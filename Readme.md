<!-- @format -->

# Parking Allotment System API

## Setup

Install dependencies and start the backend:

```bash
npm install
npm start
```

The API defaults to `http://localhost:5000`. Configure environment variables in the root `.env` file:

```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

`PORT` is the backend port. `FRONTEND_ORIGIN` is the browser frontend's full origin (scheme, hostname, and port). For multiple allowed frontend origins, separate them with commas. Restart the backend after changing `.env`.

All request bodies below use JSON. For authenticated routes, send the login token as:

```http
Authorization: Bearer <token>
```

## Endpoints

### General

| Method | Endpoint | Authentication | Inputs / behavior                               |
| ------ | -------- | -------------- | ----------------------------------------------- |
| `GET`  | `/`      | No             | Health-style response: `hello from the server`. |

### User

| Method | Endpoint       | Authentication | Inputs / behavior                                                                                                                    |
| ------ | -------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/user/signup` | No             | JSON: `{ "name": "Alex", "contactNumber": "5551234567", "vehicleNumber": "ABC123", "password": "secret" }`. All fields are required. |
| `POST` | `/user/login`  | No             | JSON: `{ "contactNumber": "5551234567", "password": "secret" }`. Returns a JWT token and user details.                               |
| `GET`  | `/user/`       | Bearer token   | No input. Returns the current user's name, contact number, and vehicle number.                                                       |

### Parking / booking

| Method | Endpoint                 | Authentication | Inputs / behavior                                                                                                                                                                                                                                          |
| ------ | ------------------------ | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/book/`                 | Bearer token   | No input. Returns available spots that are not currently locked.                                                                                                                                                                                           |
| `POST` | `/book/lock`             | Bearer token   | JSON: `{ "slotId": "<parking spot MongoDB id>" }`. Temporarily locks the spot for 30 seconds. Each user can hold one temporary lock at a time. Booked spots cannot be locked.                                                                                                                                                             |
| `POST` | `/book/`                 | Bearer token   | JSON: `{ "slotId": "<parking spot MongoDB id>", "vehicleNumber": "ABC123" }`. `vehicleNumber` may be omitted to use the vehicle number from the token. Legacy spelling `vehicalNumber` is also accepted.                                                   |
| `POST` | `/book/checkout-preview` | Bearer token   | JSON: `{ "slotId": "<parking spot MongoDB id>" }`. Returns the estimated bill for the user's active booking; does not release the spot.                                                                                                                    |
| `POST` | `/book/release`          | Bearer token   | JSON: `{ "slotId": "<parking spot MongoDB id>", "paymentConfirmed": true, "paymentMethod": "simulated_card" }`. `paymentConfirmed` must be `true`; `paymentMethod` is optional and defaults to `simulated_card`. Completes checkout and releases the spot. |

### Parking history

| Method | Endpoint    | Authentication           | Inputs / behavior                                                                                                                                                                                                         |
| ------ | ----------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`  | `/history/` | Bearer token; admin role | Optional query: `sort=newest` (default), `oldest`, `az`, or `za`. For alphabetical sorts, `field=slotname` (default) or `field=vehicle`. Example: `/history/?sort=az&field=vehicle`. Returns all parking history records. |

### Admin parking spot management

| Method   | Endpoint         | Authentication  | Inputs / behavior                                                                                   |
| -------- | ---------------- | --------------- | --------------------------------------------------------------------------------------------------- |
| `GET`    | `/admin/`        | None configured | No input. Returns all parking spots.                                                                |
| `POST`   | `/admin/`        | None configured | JSON: `{ "slotname": "A1" }`. Creates a parking spot.                                               |
| `DELETE` | `/admin/:slotId` | None configured | Path parameter `slotId` is the spot's MongoDB id. Example: `/admin/65abc123...`. Deletes that spot. |

> The admin parking spot routes currently do not enforce authentication or an admin role. CORS only controls which browser origins can read responses; it does not secure these endpoints. Add authentication and role checks before exposing these routes publicly.

## Common notes

- Use the exact frontend origin in `FRONTEND_ORIGIN`; for example, `http://localhost:5173` and `http://localhost:3000` are different origins.
- Protected endpoints return `401` when the token is missing, invalid, or expired. Login tokens expire after seven days.
- The `slotId` values are MongoDB document IDs returned with parking spots.
- Request JSON examples use placeholder values; substitute real user details and IDs.

<!-- folder stucture to follow -->

src/
├── api/
│ ├── axiosClient.js # Axios instance + request/response interceptors
│ ├── auth.api.js # signup, login, getCurrentUser
│ ├── booking.api.js # getAvailableSlots, lockSlot, bookSlot, checkoutPreview, releaseSlot
│ ├── history.api.js # getParkingHistory(params)
│ └── admin.api.js # getAllSlots, createSlot, deleteSlot
├── context/
│ └── AuthContext.jsx # token, user profile, auth actions
├── components/
│ ├── Navbar.jsx
│ ├── SlotCard.jsx
│ └── CheckoutModal.jsx
├── pages/
│ ├── AuthPage.jsx
│ ├── ParkingDashboard.jsx
│ ├── HistoryPage.jsx
│ └── AdminPage.jsx
├── App.jsx
└── main.jsx
