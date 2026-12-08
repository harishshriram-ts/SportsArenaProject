# SportsArena frontend

React + Vite frontend for the existing **SportsArena** Spring Boot backend (Java 17, Spring Boot 3.2.5, JWT, MySQL).
The backend was **not modified**. Every API call below was written against its controllers and DTOs.

## Setup

Requirements: Node.js 18+ and the backend running on `http://localhost:8080`.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

- The backend only allows CORS from `http://localhost:5173` and `http://localhost:3000` (`app.cors.allowed-origins`). The dev server is pinned to 5173.
- To point at another API, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` (must end in `/api`).
- Default admin created by the backend seeder: `admin@arena.com` / `admin123`.
- Customers register from the app. Admins cannot be registered through the API.

## Stack

React 18, Vite 5, React Router DOM 6, Axios, Lucide React, plain CSS (tokens in `src/styles/base.css`).

## Structure

```
src/
  components/   reusable UI: Navbar, ArenaCard, SlotGrid, BookingPanel, ReviewSection, Charts, Modal, ConfirmDialog, ...
  layouts/      PublicLayout, AuthLayout, AdminLayout
  pages/        customer pages; pages/admin/ for the admin panel
  services/     api.js (Axios instance + interceptors) and one file per backend area
  context/      AuthContext (session), ToastContext (notifications)
  hooks/        useAsync, useDocumentTitle
  utils/        format, validators, errors, sports, constants, authStorage
  styles/       base, components, layout, pages, admin
```

## Routes and access

| Route | Access |
| --- | --- |
| `/`, `/arenas`, `/arenas/:id`, `/login`, `/register` | public |
| `/tournaments`, `/tournaments/:id`, `/profile` | any signed-in user (the backend requires a token for all tournament endpoints) |
| `/my-bookings`, `/my-registrations` | customers (`USER`) |
| `/admin`, `/admin/arenas`, `/admin/bookings`, `/admin/tournaments`, `/admin/registrations`, `/admin/users`, `/admin/reviews` | admins (`ADMIN`) |

`ProtectedRoute` sends signed-out visitors to `/login` (and back afterwards) and sends users with the wrong role to their own home. The backend still enforces roles with `@PreAuthorize`; the frontend guard is a convenience, not security.

## Authentication

`POST /auth/login` and `/auth/register` return `{ token, id, name, email, role }`. That object is stored under `localStorage["sportsarena.auth"]`. An Axios request interceptor sends `Authorization: Bearer <token>`. A 401 from a protected endpoint, or the token's own `exp` passing, signs the user out.

## Endpoints used

| Feature | Call |
| --- | --- |
| Register / login | `POST /auth/register`, `POST /auth/login` |
| Arenas | `GET /arenas[?sport=]`, `GET /arenas/{id}` |
| Availability | `GET /arenas/{id}/availability?date=YYYY-MM-DD` → `[{startTime, endTime, status}]`, `status` is `null` (free), `PENDING` or `CONFIRMED` |
| Book | `POST /bookings` `{arenaId, date, startTime, endTime}` |
| My bookings / cancel | `GET /bookings/my`, `PUT /bookings/{id}/cancel` |
| Reviews | `GET /arenas/{id}/reviews`, `POST /arenas/{id}/reviews` `{rating, comment}` |
| Tournaments | `GET /tournaments`, `GET /tournaments/{id}` |
| Register a team | `POST /tournament-registrations/{tournamentId}` `{teamName, teamSize, captainName, contactNumber}` |
| My registrations | `GET /tournament-registrations/my` |
| Admin stats | `GET /admin/dashboard`, `GET /admin/stats` |
| Admin arenas | `POST /arenas`, `PUT /arenas/{id}`, `DELETE /arenas/{id}` |
| Admin bookings | `GET /bookings`, `PUT /bookings/{id}/confirm`, `PUT /bookings/{id}/cancel` |
| Admin users / reviews | `GET /admin/users`, `GET /admin/reviews`, `DELETE /admin/reviews/{id}` |
| Admin tournaments | `POST /tournaments`, `PUT /tournaments/{id}`, `DELETE /tournaments/{id}` |
| Admin registrations | `GET /tournament-registrations/tournament/{id}`, `PUT /tournament-registrations/admin/{id}/status?status=APPROVED\|REJECTED` |

Booking slots are one hour each. A customer can extend a selection across neighbouring open hours; the request carries the first start and last end.

## Backend behaviour the UI works around

1. **Search by location is client-side.** The backend only filters by `sport`. Text search (name, location) and price sorting run in the browser.
2. **Tournament endpoints need a login.** Visitors who are signed out are asked to sign in before seeing tournaments.
3. **Tournament errors have no message.** `TournamentRegistrationService` throws `ResponseStatusException`, and Spring Boot's default error body omits the message. The UI shows a status-based explanation (400 closed/full/invalid, 409 duplicate team or user).
4. **Tournament status cannot be edited.** `TournamentRequest` has no `status` field; the backend sets `UPCOMING` on creation. The UI shows status read-only.
5. **Arena delete is a soft delete** (`active=false`), so it disappears from listings but old bookings keep their arena. The confirmation dialog says so.
6. **Pending bookings expire.** The backend cancels `PENDING` bookings older than `app.booking.hold-minutes` (15). The value is mirrored in `src/utils/constants.js`.
7. **Two stats endpoints.** `/admin/dashboard` counts all arenas including deactivated ones; `/admin/stats` counts active ones. The dashboard uses `/admin/stats` for the "Active arenas" figure.
8. **Revenue** is the sum of `CONFIRMED` bookings only (`BookingRepository.totalRevenue`).
9. **No profile endpoint.** The profile page shows the session returned at login.
10. **Payments are not wired.** `/payments/create-order` and `/payments/verify` exist, but `application.properties` holds placeholder Razorpay keys ("Payment Later"). Bookings are confirmed by an admin, as the brief describes.

## Backend issue to check (not changed)

`JwtAuthFilter` stores the **user id string** as the authentication principal, but `BookingController`, `ReviewController` and `PaymentController` declare `@AuthenticationPrincipal User user`. Spring resolves that parameter to `null` when the principal is not a `User`, so from reading the code these calls are likely to fail with HTTP 500 on the server:

- `POST /api/bookings`, `GET /api/bookings/my`, `PUT /api/bookings/{id}/cancel`
- `POST /api/arenas/{id}/reviews`
- `/api/payments/*`

`TournamentRegistrationController` reads the id from `authentication.getName()` instead and is not affected. This was concluded from the source only; **it has not been run**. If you see "The server hit an error..." when booking, check the backend log for a `NullPointerException` first. A fix belongs in the backend (for example, resolve the user from `authentication.getName()` in those controllers); this project deliberately leaves it untouched.

## Verification status

See the delivery notes in the chat for what was run and what was not. In short: `npm install` and `npm run build` could not be run in the build environment (no npm registry access), no `package-lock.json` is included, and nothing was tested against a live backend or in a browser.
