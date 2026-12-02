I'm in **Ask mode**, so I can't overwrite `README.md` on disk. Below is a full replacement README for the **current** app (Dapper + SPs, Aggregate BFF, memberships, React frontend). Switch to **Agent mode** if you want me to write it into the repo.

---

```markdown
# WellTimes Appointment Booking System

A microservices-based online appointment booking system built with ASP.NET Core (.NET 10), Dapper, SQL Server stored procedures, and a React (Vite) frontend. Doctors publish time slots, patients book and cancel them, admins manage doctor accounts and membership plans, and an Aggregate (BFF) service enriches appointment lists with contact emails.

Built as an internship project. The goal is a clean, understandable design—without unnecessary over-engineering.

## Table of contents

- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Roles and permissions](#roles-and-permissions)
- [API reference](#api-reference)
- [How authentication works](#how-authentication-works)
- [AggregateService (BFF)](#aggregateservice-bff)
- [Error handling](#error-handling)
- [Double-booking protection](#double-booking-protection)
- [Memberships](#memberships)
- [SOLID principles](#solid-principles-in-this-codebase)
- [Manual test walkthrough](#manual-test-walkthrough)
- [Production notes](#production-notes)
- [Known limitations](#known-limitations)
- [Future improvements](#future-improvements)

---

## Architecture

Three backend services (plus a SPA). **AuthService** and **AppointmentService** each own a database and never read each other's tables. They do not call each other at runtime for booking. They share JWT settings (issuer, audience, secret).

**AggregateService** is a small BFF: it calls AppointmentService (user JWT) and AuthService internal APIs (service key) to return appointment overviews with emails. It does **not** own a database and does **not** replace direct frontend calls to Auth or Appointment for login, slots, booking, or memberships.

```
                         +------------------------+
  Register / login       |      AuthService       |     WellTimes_AuthDb
  Users / memberships    |  JWT, users, plans,    | --> Users, MembershipPlans,
  Admin: doctors         |  memberships           |     Memberships
                         +-----------+------------+
                                     |
                           JWT (sub, name, role)
                                     |
         +---------------------------+----------------------------+
         |                           |                            |
         v                           v                            v
+------------------+      +----------------------+      +---------------------+
| AppointmentSvc   |      |  AggregateService    |      |  React frontend     |
| slots, bookings  | <----|  BFF overview+emails | <----|  Vite :5173         |
| WellTimes_       |      |  (no database)       |      |  Auth / Appt / Agg  |
| AppointmentDb    |      +----------+-----------+      +---------------------+
+------------------+                 |
                                     | X-Service-Key
                                     v
                              Auth internal users API
```

### Key design decisions

| Decision | Why |
|----------|-----|
| **Database per service** | Appointments store `PatientId` / slots store `DoctorId` as Guids from the JWT `sub`. No FK to AuthDb. |
| **Stateless JWT auth** | AppointmentService and AggregateService validate tokens locally with the shared secret. Booking does not call AuthService. |
| **Dapper + stored procedures** | All inserts/updates/deletes/selects/searches go through SQL Server SPs—no EF Core runtime queries. |
| **Layered services** | Controller → Service → Repository → SP. |
| **Small duplicated files** | `AppException`, middleware, `Roles`, Bearer OpenAPI transformer duplicated per service instead of a shared library that couples releases. |
| **Aggregate as BFF** | Orchestrates read models (emails). Soft-fails Auth enrichment; hard-fails if Appointment is unavailable. |

---

## Tech stack

| Area | Choice |
|------|--------|
| APIs | ASP.NET Core Web API (.NET 10), controllers |
| Database | SQL Server (LocalDB for development) |
| Data access | Dapper + SQL Server stored procedures |
| Auth | JWT bearer (HMAC-SHA256), RBAC |
| Password hashing | BCrypt (BCrypt.Net-Next) |
| API docs | OpenAPI + Swagger UI (Development) |
| Frontend | React + TypeScript + Vite |
| Resilience (Aggregate) | `Microsoft.Extensions.Http.Resilience` on outbound HttpClients |

---

## Project structure

```
WellTimes.Appointments/
├── AuthService/                 # :7023 — users, JWT, memberships
├── AppointmentService/          # :7259 — slots, appointments
├── AggregateService/            # :7300 — BFF appointment overview
├── AuthDb/                      # SQL scripts for WellTimes_AuthDb
├── AppointmentDb/               # SQL scripts for WellTimes_AppointmentDb
├── welltimes-frontend/          # React SPA
├── 006_SeedMembershipPlans.sql  # Sample plans (Basic / Standard / Premium)
└── WellTimes.Appointments.slnx
```

### AuthService (typical layout)

| Folder | Role |
|--------|------|
| `Controllers/` | Auth, Admin, Users, MembershipPlans, Memberships, InternalUsers |
| `Services/` | Account, Admin, User, Membership*, UserDirectory |
| `Repositories/` | User, MembershipPlan, Membership (Dapper → SPs) |
| `Data/` | `StoredProcedures`, `StoredProcedure` helper, health check |
| `Security/` | JWT token service, BCrypt hasher, service-key filter |
| `Exceptions/` + `Middleware/` | Typed errors + global handler |

### AppointmentService

| Folder | Role |
|--------|------|
| `Controllers/` | Slots, Appointments |
| `Services/` | SlotService, BookingService |
| `Repositories/` | Slot, Appointment |
| `Data/` | SP names + Dapper helper |

### AggregateService

| Folder | Role |
|--------|------|
| `Controllers/` | `GET /api/aggregate/appointments` |
| `Services/` | Merge appointments + user emails |
| `Clients/` | HttpClients: Bearer forward → Appointment; `X-Service-Key` → Auth |
| *No SQL / no repositories* | |

### What each layer must / must not do

| Layer | Responsibility | Must not |
|-------|----------------|----------|
| Controller | HTTP, identity, status codes | Business rules or SQL |
| Service | Business rules | Know HTTP or raw SQL |
| Repository | Call stored procedures via Dapper | Business decisions |
| DTO | API shape | Logic |
| Model | Persistence shape | Logic |

---

## Getting started

### Prerequisites

- .NET 10 SDK  
- Visual Studio (ASP.NET workload) or VS Code / Cursor  
- SQL Server LocalDB (or full SQL Server)  
- Node.js (for the frontend)

### 1. Connection strings

**AuthService** `appsettings.json`:

```json
"ConnectionStrings": {
  "AuthDb": "Server=(localdb)\\MSSQLLocalDB;AttachDbFilename=C:\\Users\\...\\WellTimes_AuthDb.mdf;Database=WellTimes_AuthDb;Trusted_Connection=True;"
}
```

**AppointmentService** similarly points at `WellTimes_AppointmentDb`.

Adjust paths/server if needed. SSMS must connect to the **same** LocalDB instance the apps use.

### 2. Apply SQL scripts (not EF migrations)

Run in order against the right database:

**AuthDb**

1. `AuthDb/001_Schema.sql`  
2. `AuthDb/002_StoredProcedures.sql`  
3. `AuthDb/003_UserSummaries.sql`  
4. `AuthDb/004_Membership_Schema.sql`  
5. `AuthDb/005_Membership_StoredProcedures.sql` (ensure `QUOTED_IDENTIFIER ON` for filtered indexes)  
6. Seed plans: repo-root `006_SeedMembershipPlans.sql` (Basic / Standard / Premium)  
7. `AuthDb/007_Users_Crud_StoredProcedures.sql`  

**AppointmentDb**

1. `AppointmentDb/001_Schema.sql`  
2. `AppointmentDb/002_StoredProcedures.sql`  

Example:

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d WellTimes_AuthDb -i "AuthDb\001_Schema.sql"
# ... remaining scripts
```

### 3. JWT (identical on Auth, Appointment, Aggregate)

```json
"Jwt": {
  "Issuer": "WellTimes.AuthService",
  "Audience": "WellTimes.Services",
  "SecretKey": "dev-only-secret-key-change-me-at-least-32-chars!!",
  "ExpiryMinutes": 60
}
```

If any value differs, tokens fail with **401**.

### 4. Internal service key (Auth + Aggregate)

Used for Aggregate → Auth `GET /api/internal/users`:

```json
"InternalApi": {
  "ServiceKey": "dev-only-internal-service-key-change-me-0123456789"
}
```

Must be at least 32 characters and **match** on both services.

### 5. Seeded admin (Development)

In `AuthService/appsettings.Development.json` at the **root** (not under `Logging`):

```json
"SeedAdmin": {
  "FullName": "System Admin",
  "Email": "admin@welltime.com",
  "Password": "ChangeMe-Admin-123"
}
```

Idempotent: skips if the email already exists.

### 6. Run the backends

Multi-startup: AuthService, AppointmentService, AggregateService → Start (F5), or:

```powershell
dotnet run --project AuthService --launch-profile https
dotnet run --project AppointmentService --launch-profile https
dotnet run --project AggregateService --launch-profile https
```

| Service | HTTPS | HTTP | Swagger |
|---------|-------|------|---------|
| AuthService | https://localhost:7023 | http://localhost:5097 | `/swagger` |
| AppointmentService | https://localhost:7259 | http://localhost:5146 | `/swagger` |
| AggregateService | https://localhost:7300 | http://localhost:5300 | `/swagger` |

Health: `/health` on each service.

### 7. Run the frontend

```powershell
cd welltimes-frontend
npm install
npm run dev
```

`.env`:

```
VITE_AUTH_API_URL=https://localhost:7023
VITE_APPOINTMENT_API_URL=https://localhost:7259
VITE_AGGREGATE_API_URL=https://localhost:7300
```

App: http://localhost:5173  

Missing `VITE_AGGREGATE_API_URL` fails fast with a clear env error.

---

## Roles and permissions

| Capability | Anonymous | Patient | Doctor | Admin |
|------------|-----------|---------|--------|-------|
| Register (always Patient) | yes | | | |
| Log in | yes | yes | yes | yes |
| Create doctor / manage users | | | | yes |
| Membership plans CRUD / search | | read active | read active | full |
| Subscribe / cancel membership | | yes | | admin cancel/edit |
| Create / edit / delete slots | | | yes | |
| View available slots | | yes | yes | yes |
| Book / cancel appointment | | yes | | |
| View my appointments / doctor bookings | | my | doctor | lists via API |
| Aggregate overview (+ emails) | | yes | yes | no (UI does not call Agg) |

Roles are never chosen by public registration. Doctors are created by Admin. First Admin comes from the seeder.

---

## API reference

### AuthService (`https://localhost:7023`)

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/Auth/register` | Public | Create Patient |
| POST | `/api/Auth/login` | Public | JWT + user |
| POST | `/api/admin/doctors` | Admin | Create Doctor |
| POST | `/api/users?role=` | Admin | Create user (any role) |
| GET | `/api/users` | Admin | List users (`?role=`) |
| GET | `/api/users/{id}` | Admin | Get user |
| PUT | `/api/users/{id}` | Admin | Update user |
| DELETE | `/api/users/{id}` | Admin | Delete user (blocked if in use) |
| GET/POST/PUT/DELETE | `/api/membership-plans` | Auth / Admin write | Plans CRUD |
| GET | `/api/membership-plans/search` | Admin | Paged search |
| POST/GET/PUT/DELETE | `/api/memberships` | Patient / Admin | Subscribe, list, update, cancel |
| GET | `/api/memberships/me` | Patient | Own memberships |
| GET | `/api/internal/users?ids=` | Service key | User summaries for Aggregate |
| GET | `/health` | Public | Health |

Register / doctor body:

```json
{ "fullName": "Test Patient", "email": "patient@welltime.com", "password": "Passw0rd123" }
```

Validation: name required (max 100), email (max 256), password 6–100 chars. Emails trimmed/lowercased; unique in DB.

### AppointmentService (`https://localhost:7259`)

All routes below need `Authorization: Bearer <token>` unless noted.

| Method | Route | Role | Description |
|--------|-------|------|-------------|
| POST | `/api/slots` | Doctor | Create slot |
| GET | `/api/slots` | Authenticated | Available slots (collection) |
| GET | `/api/slots/available` | Authenticated | Same list (alias) |
| GET | `/api/slots/mine` | Doctor | Doctor’s slots |
| GET | `/api/slots/{id}` | Authenticated | Get by id |
| PUT | `/api/slots/{id}` | Doctor | Change times |
| DELETE | `/api/slots/{id}` | Doctor | Delete open slot |
| POST | `/api/appointments` | Patient | Book |
| GET | `/api/appointments` | Role-scoped | Admin all / doctor / patient |
| GET | `/api/appointments/my` | Patient | My appointments |
| GET | `/api/appointments/doctor` | Doctor | Bookings on my slots |
| GET | `/api/appointments/{id}` | Owner / doctor / admin | Get by id |
| PUT/DELETE | `/api/appointments/{id}` | Patient | Cancel (soft) |
| POST | `/api/appointments/{id}/cancel` | Patient | Legacy cancel |
| GET | `/health` | Public | Health |

Doctor/patient identity always comes from the token, never from the body.

### AggregateService (`https://localhost:7300`)

| Method | Route | Role | Description |
|--------|-------|------|-------------|
| GET | `/api/aggregate/appointments` | Patient, Doctor | Appointments + emails (+ optional warnings) |
| GET | `/health` | Public | Health |

Response shape (conceptually): `{ items: [...], warnings: string[] }`.

### Status codes

| Code | Meaning |
|------|---------|
| 200 / 201 / 204 | Success / created / no content |
| 400 | Validation / invalid times |
| 401 | Missing/invalid token or bad login |
| 403 | Wrong role |
| 404 | Not found (incl. “not yours”) |
| 409 | Conflict (email, overlap, booked, membership) |
| 502 / 503 | Aggregate: bad/unavailable upstream (Appointment) |
| 500 | Unexpected (logged; generic client message) |

Error body (business errors):

```json
{ "status": 409, "message": "This slot has already been booked.", "traceId": "0HNG..." }
```

---

## How authentication works

1. User logs in at AuthService; password checked against BCrypt hash.  
2. AuthService returns a signed JWT: `sub`, `email`, `name`, `role`, `jti`, `nbf`, `exp`, `iss`, `aud`.  
3. Client sends `Authorization: Bearer <token>`.  
4. Each API validates signature, issuer, audience, lifetime (~30s skew), then enforces `[Authorize(Roles = ...)]`.  

JWT is signed, not encrypted—never put secrets in claims. Login uses one generic failure message for unknown email and wrong password.

---

## AggregateService (BFF)

**Responsibilities**

- Call AppointmentService with the **user JWT** (`/appointments/my` or `/doctor`).  
- Deduplicate patient/doctor ids; batch Auth `GET /api/internal/users` with **`X-Service-Key`**.  
- Merge into overview DTOs (names already on appointments; emails from Auth).  
- **Graceful degradation**: Auth down → still **200** with `null` emails and a warning.  
- **Hard failure**: Appointment down → **503/502**, not a fake empty success.  

**Not Aggregate’s job:** owning SQL, booking/membership rules, edge rate limiting / DDoS (use a gateway).

**Frontend:** Bookings, My Appointments, and My Slots (patient details) use Aggregate. Admin pages do not.

---

## Error handling

- Business errors inherit `AppException` with an HTTP status.  
- Global middleware (first in pipeline):  
  - `AppException` → warning log + exact status/message (+ `traceId`)  
  - Other exceptions → error log + generic 500  
- Booking/cancel/membership writes use SPs with transactions / result codes so steps stay consistent.  
- Times stored/returned as UTC.

---

## Double-booking protection

1. Service checks `IsBooked` → friendly **409**.  
2. SP booking: `UPDATE Slots SET IsBooked = 1 WHERE Id = @id AND IsBooked = 0` then insert (atomic).  
3. Filtered unique index on `Appointments(SlotId) WHERE Status = 'Booked'`.  

Application messages + database guarantees.

---

## Memberships

- **Plans** (Admin): price (PKR), duration days, max active bookings, soft deactivate.  
- **Subscribe** (Patient): one Active membership per user; past end date surfaces as **Expired** (calculated).  
- Conflicts: already active, plan inactive → **409**.  
- Frontend: Admin **Plans** / **Memberships**; Patient **Membership**.

---

## SOLID principles in this codebase

| Principle | Where |
|-----------|--------|
| **S** | Controllers / services / repositories split; token service vs hasher vs middleware |
| **O** | New `AppException` types without changing middleware |
| **L** | `IPasswordHasher`, `ITokenService`, exception subclasses |
| **I** | Small interfaces (`ISlotRepository` vs `IAppointmentRepository`, membership vs account) |
| **D** | Constructors + DI; repositories depend on connection factory + SP names, not EF |

Also: options pattern for JWT / InternalApi / SeedAdmin; DTOs ≠ models; role name constants.

---

## Manual test walkthrough

### Backend (Swagger)

1. Login as seeded admin → role Admin.  
2. `POST /api/admin/doctors` → 201; login as doctor; create a future slot.  
3. Register/login patient; list available slots; book → 201; second book → 409.  
4. Security: no token → 401; wrong role → 403; cancel someone else’s appointment → 404.  
5. Cancel → slot available again; second cancel → 409.  
6. Membership: list plans → subscribe → subscribe again → 409; expire via SQL → status Expired → subscribe again.  
7. Aggregate: with all services up, overview includes emails; stop Auth → bookings still list with warning; stop Appointment → Aggregate 503.

### Frontend

1. Admin: Plans / Memberships in sidebar; create/search/deactivate plans; manage memberships.  
2. Patient: Membership subscribe/cancel; appointments show doctor email via Aggregate.  
3. Doctor: Bookings / My Slots show patient email; Network tab → Aggregate `:7300` for overview.  
4. Doctor visiting `/membership-plans` → redirected to dashboard.  
5. Stop Auth → membership pages show “Cannot reach the server…” + Try again.

---

## Production notes

- Never commit JWT secret, service key, or seed passwords; use env vars / secret stores.  
- Rotate/remove seed admin after first deploy.  
- Prefer trusted TLS and least-privilege SQL logins.  
- Keep Swagger Development-only.  
- Rate-limit login/register at the edge (gateway); Aggregate is not a DDoS shield.  
- Keep Auth and Aggregate `InternalApi:ServiceKey` in sync.

---

## Known limitations

- Role changes in DB do not affect existing JWTs until expiry (no refresh/revocation).  
- `DoctorName` / `PatientName` on slots/appointments are snapshots at write time.  
- Cross-DB Guids: deleting a user does not cascade slots/appointments.  
- Membership `MaxActiveBookings` is stored but not enforced in Appointment booking yet.  
- Limited automated tests.  
- Aggregate covers overview reads only—not a full API gateway.

---

## Future improvements

- Unit tests for services with fake repositories  
- Enforce membership booking limits in AppointmentService  
- Notification service on `AppointmentBooked` (queue)  
- Docker Compose for all services + SQL  
- YARP/API gateway as single public entry + rate limits  
- Refresh tokens / revocation  
- Structured logging (e.g. Serilog) keyed by `traceId`
```

---

Paste this over the existing root `README.md`, or switch to **Agent mode** and ask me to apply it.
