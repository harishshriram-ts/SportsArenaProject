# Sports Arena Management System - Backend

Spring Boot 3 + MySQL + JWT + Razorpay

## Run
1. Install Java 17 + MySQL, start MySQL.
2. Edit `src/main/resources/application.properties`:
   - MySQL username/password
   - Razorpay TEST keys (razorpay.key-id / razorpay.key-secret)
3. `mvn spring-boot:run`  (or run SportsArenaApplication from IntelliJ/Eclipse)
4. API is at http://localhost:8080

Default admin: admin@arena.com / admin123 (change it!)

## Endpoints
POST /api/auth/register | /api/auth/login
GET  /api/arenas?sport=Football | /api/arenas/{id} | /api/arenas/{id}/availability?date=2026-12-05
POST/PUT/DELETE /api/arenas  (ADMIN)
POST /api/bookings | GET /api/bookings/my | PUT /api/bookings/{id}/cancel | GET /api/bookings (ADMIN)
POST /api/payments/create-order/{bookingId} | POST /api/payments/verify
GET  /api/admin/stats (ADMIN)

Send the JWT as:  Authorization: Bearer <token>
