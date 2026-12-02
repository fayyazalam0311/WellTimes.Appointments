# WellTimes Appointment Booking System

An online appointment booking system built as small, independent services: **ASP.NET Core (.NET 10)** APIs using **Dapper** and **SQL Server stored procedures**, plus a **React + TypeScript** single-page app.

- **Patients** browse open time slots, book and cancel appointments, and subscribe to membership plans.
- **Doctors** publish, edit and delete their slots, and see who has booked them (with contact emails).
- **Admins** create doctor accounts, manage users, and manage membership plans and memberships.

Built as an internship project. The goal is a clean, understandable design without unnecessary over-engineering.

## Table of contents

1. [Architecture](#architecture)
2. [Tech stack](#tech-stack)
3. [Repository structure](#repository-structure)
4. [Getting started](#getting-started)
5. [Roles and permissions](#roles-and-permissions)
6. [API reference](#api-reference)
7. [How authentication works](#how-authentication-works)
8. [AggregateService (BFF)](#aggregateservice-bff)
9. [Error handling](#error-handling)
10. [Concurrency and double-booking protection](#concurrency-and-double-booking-protection)
11. [Memberships](#memberships)
12. [Database conventions](#database-conventions)
13. [Frontend](#frontend)
14. [SOLID principles in this codebase](#solid-principles-in-this-codebase)
15. [Manual test walkthrough](#manual-test-walkthrough)
16. [Troubleshooting](#troubleshooting)
17. [Production notes](#production-notes)
18. [Known limitations](#known-limitations)
19. [Future improvements](#future-improvements)

---

## Architecture

Three backend services and one single-page app.

**AuthService** and **AppointmentService** each own their own database and never read each other's tables. They do not call each other to book an appointment. They share only the JWT settings (issuer, audience, secret), so each can verify a token on its own.

**AggregateService** is a small backend-for-frontend (BFF) with **no database**. It calls AppointmentService with the user's own JWT, calls AuthService's internal API with a service key, and returns appointments enriched with contact emails.

```
                        +--------------------------+
  Register / login      |       AuthService        |      WellTimes_AuthDb
  Users, memberships    |  JWT, users, plans,      | ---> Users, MembershipPlans,
  Admin: doctors        |  memberships             |      Memberships
                        +------------+-------------+
                                     |
                         JWT claims: sub, name, role
                                     |
        +----------------------------+-----------------------------+
        |                            |                             |
        v                            v                             v
+-------------------+     +----------------------+     +----------------------+
| AppointmentService|     |   AggregateService   |     |   React frontend     |
| slots, bookings   | <---|  appointment overview| <---|   Vite on :5173      |
| WellTimes_        |     |  + emails (no DB)    |     |   calls Auth,        |
| AppointmentDb     |     +-----------+----------+     |   Appointment and    |
+-------------------+                 |                |   Aggregate          |
                                      | X-Service-Key  +----------------------+
                                      v
                          AuthService internal users API
```

### Key design decisions

| Decision | Why |
|---|---|
| **Database per service** | `Slots` store `DoctorId` and `Appointments` store `PatientId` as Guids copied from the JWT `sub` claim. There is no foreign key to the users table, so the services deploy independently. |
| **Stateless JWT authentication** | Every service validates the token locally with the shared secret. Booking never calls AuthService. |
| **Dapper and stored procedures only** | Every insert, update, delete, select and search runs through a SQL Server stored procedure. No EF Core, no inline SQL in C#. |
| **Layered code** | Controller, then Service, then Repository, then stored procedure. Each layer has one job. |
| **Small duplicated files** | `AppException`, the exception middleware, `Roles` and the OpenAPI Bearer transformer exist once per service. A shared library would force all services to be released together. |
| **Aggregate service as a BFF** | It combines data from two services. If the optional enrichment (AuthService) fails, the response degrades gracefully. If the essential data (AppointmentService) fails, it returns an error. |
| **Result codes from stored procedures** | A procedure returns a number such as "overlap" or "already booked". The service turns it into a named exception, and the middleware turns that into an HTTP status. SQL knows nothing about HTTP. |

---

## Tech stack

| Area | Choice |
|---|---|
| APIs | ASP.NET Core Web API (.NET 10), controllers |
| Database | SQL Server (LocalDB for development) |
| Data access | Dapper and stored procedures, with a UTC `DateTime` type handler |
| Authentication | JWT bearer tokens (HMAC-SHA256) and role-based access control |
| Password hashing | BCrypt (`BCrypt.Net-Next`) |
| Service-to-service | Typed `HttpClient`s with `Microsoft.Extensions.Http.Resilience` (retry, timeout, circuit breaker) |
| API documentation | OpenAPI and Swagger UI (Development only) |
| Frontend | React, TypeScript, Vite |
| Frontend styling and UI | Tailwind CSS, framer-motion, lucide-react, Plus Jakarta Sans |
| Frontend routing | React Router |

---

## Repository structure

```
WellTimes.Appointments/
├── AuthService/                  users, JWT, memberships, internal user API
├── AppointmentService/           slots and appointments
├── AggregateService/             appointment overview with emails (BFF)
├── AuthDb/                       SQL scripts for WellTimes_AuthDb
├── AppointmentDb/                SQL scripts for WellTimes_AppointmentDb
├── welltimes-frontend/           React single-page app
└── WellTimes.Appointments.slnx
```

### Backend folder conventions (every service)

| Folder | Contents |
|---|---|
| `Controllers/` | HTTP endpoints. They read identity from the token, call a service and shape the response. No business rules and no SQL. |
| `Services/` | Business rules and their interfaces. They know nothing about HTTP or SQL. |
| `Repositories/` | Data access through Dapper. Each method opens a connection and calls one stored procedure. |
| `Data/` | `ISqlConnectionFactory`, the `StoredProcedures` name constants, the Dapper command helper, the UTC type handler, the database health check. |
| `Models/` | Classes that mirror table rows and joined read shapes, plus result-code enums and paging types. |
| `Dtos/` | Request and response shapes of the API. |
| `Options/` | Strongly typed configuration classes (`JwtOptions`, `SeedAdminOptions`, `InternalApiOptions`). |
| `Constants/` | `Roles` and similar constants. |
| `Exceptions/` | `AppException` (carries an HTTP status) and its subclasses. |
| `Middleware/` | The global exception handler. |
| `Security/` | Token service, password hasher, claims helpers, service-key filter, OpenAPI Bearer transformer. |

Naming follows the standard C# rules: `PascalCase` for types, methods, properties and constants, `camelCase` for parameters and locals, `_camelCase` for private fields, an `I` prefix for interfaces, an `Async` suffix for methods that return a `Task`, one top-level type per file, and namespaces that match the folders.

---

## Getting started

### Prerequisites

- .NET 10 SDK
- Visual Studio with the **ASP.NET and web development** workload (or any editor and the `dotnet` CLI)
- SQL Server LocalDB (installed with Visual Studio) or a full SQL Server instance
- SQL Server Management Studio (SSMS), to run the SQL scripts
- Node.js (LTS) for the frontend

### 1. Configure the connection strings

Each service has its own database.

**AuthService** `appsettings.json`:

```json
"ConnectionStrings": {
  "AuthDb": "Server=(localdb)\\MSSQLLocalDB;Database=WellTimes_AuthDb;Trusted_Connection=True;TrustServerCertificate=True"
}
```

**AppointmentService** `appsettings.json`:

```json
"ConnectionStrings": {
  "AppointmentDb": "Server=(localdb)\\MSSQLLocalDB;Database=WellTimes_AppointmentDb;Trusted_Connection=True;TrustServerCertificate=True"
}
```

Adjust the server name if you use a full SQL Server instance. SSMS must connect to **the same server** the apps use, otherwise the databases look missing.

### 2. Create the databases and apply the SQL scripts

The database schema is owned by SQL scripts, not by migrations. Every script can be run more than once safely. Create an empty database first if it does not exist (`CREATE DATABASE WellTimes_AuthDb;` and `CREATE DATABASE WellTimes_AppointmentDb;`), then open each file in SSMS (**File, Open, File**), choose the right database, and press **Execute**, in this order.

**WellTimes_AuthDb**

| Order | Script | Purpose |
|---|---|---|
| 1 | `AuthDb/001_Schema.sql` | `Users` table and unique email index |
| 2 | `AuthDb/002_StoredProcedures.sql` | Create user, get user by email |
| 3 | `AuthDb/003_UserSummaries.sql` | User summaries for the aggregate service |
| 4 | `AuthDb/004_Membership_Schema.sql` | Plans and memberships tables, constraints and indexes |
| 5 | `AuthDb/005_Membership_StoredProcedures.sql` | Plan and membership procedures, and the membership details function |
| 6 | `AuthDb/006_SeedMembershipPlans.sql` | Optional sample plans (Basic, Standard, Premium) |
| 7 | `AuthDb/007_Users_Crud_StoredProcedures.sql` | User management procedures (list, update, delete) |

**WellTimes_AppointmentDb**

| Order | Script | Purpose |
|---|---|---|
| 1 | `AppointmentDb/001_Schema.sql` | `Slots` and `Appointments` tables, indexes and the filtered unique booking index |
| 2 | `AppointmentDb/002_StoredProcedures.sql` | Slot and appointment procedures |

Scripts that create filtered indexes need `QUOTED_IDENTIFIER ON`. SSMS sets this by default. If you run scripts with `sqlcmd`, add the `-I` switch.

Check afterwards with `SELECT name FROM sys.procedures;` in each database.

### 3. JWT settings (identical in all three services)

Put this in `AuthService`, `AppointmentService` and `AggregateService` `appsettings.json`. `ExpiryMinutes` is only used by AuthService.

```json
"Jwt": {
  "Issuer": "WellTimes.AuthService",
  "Audience": "WellTimes.Services",
  "SecretKey": "<any random string of at least 32 characters, the same in all services>",
  "ExpiryMinutes": 60
}
```

If any value differs between services, every token is rejected with `401`.

### 4. Internal service key (AuthService and AggregateService)

Used by the aggregate service to call `GET /api/internal/users`:

```json
"InternalApi": {
  "ServiceKey": "<random string of at least 32 characters, the same in both services>"
}
```

### 5. Service addresses and CORS

`AggregateService` `appsettings.json`:

```json
"Services": {
  "AuthServiceUrl": "https://localhost:7023",
  "AppointmentServiceUrl": "https://localhost:7259"
}
```

Every service lists the origins allowed to call it from a browser:

```json
"Cors": {
  "AllowedOrigins": [ "http://localhost:5173" ]
}
```

The value must match the address Vite prints exactly (scheme, host and port, with no trailing slash).

### 6. Seeded admin account (development)

AuthService creates the first Admin at startup if the email does not exist yet. Put this at the **root** of `AuthService/appsettings.Development.json`:

```json
"SeedAdmin": {
  "FullName": "System Admin",
  "Email": "admin@welltime.com",
  "Password": "<a development password>"
}
```

Public registration always creates a Patient. Doctors are created by an Admin. The seeder never changes an account that already exists.

### 7. Trust the development HTTPS certificate

Run once, accept the prompt, and restart the browser:

```
dotnet dev-certs https --trust
```

### 8. Run the backend

In Visual Studio: right-click the solution, choose **Properties, Startup Project, Multiple startup projects**, set `AuthService`, `AppointmentService` and `AggregateService` to **Start**, and press F5. Or run each one from a terminal:

```
dotnet run --project AuthService --launch-profile https
dotnet run --project AppointmentService --launch-profile https
dotnet run --project AggregateService --launch-profile https
```

| Service | HTTPS | HTTP | Swagger |
|---|---|---|---|
| AuthService | https://localhost:7023 | http://localhost:5097 | `/swagger` |
| AppointmentService | https://localhost:7259 | http://localhost:5146 | `/swagger` |
| AggregateService | https://localhost:7300 | http://localhost:5300 | `/swagger` |

Every service exposes `/health`, which returns `Healthy` when it can do its job (the Auth and Appointment services open a connection to their own database).

### 9. Run the frontend

```
cd welltimes-frontend
npm install
npm run dev
```

Create `welltimes-frontend/.env`:

```
VITE_AUTH_API_URL=https://localhost:7023
VITE_APPOINTMENT_API_URL=https://localhost:7259
VITE_AGGREGATE_API_URL=https://localhost:7300
```

Open http://localhost:5173. Vite reads `.env` only at startup, so restart `npm run dev` after changing it. A missing variable fails immediately with a clear message.

Other scripts: `npm run build` (production build) and `npm run lint`.

---

## Roles and permissions

| Capability | Anonymous | Patient | Doctor | Admin |
|---|:---:|:---:|:---:|:---:|
| Register (always creates a Patient) | yes | | | |
| Log in | yes | yes | yes | yes |
| Create doctors, manage users | | | | yes |
| View membership plans | | active plans | active plans | all plans |
| Create, edit, deactivate plans | | | | yes |
| Subscribe to and cancel own membership | | yes | | |
| Edit or cancel any membership | | | | yes |
| Create, edit, delete own slots | | | yes | |
| View open slots | | yes | yes | yes |
| Book and cancel appointments | | yes | | |
| See own appointments | | yes | | |
| See bookings on own slots | | | yes | |
| Aggregate overview (with emails) | | yes | yes | no (403) |

A role can never be chosen by the caller. The role always comes from the signed token, and the user's id and name come from the token too, never from a request body.

---

## API reference

All endpoints except register, login and `/health` need the header `Authorization: Bearer <token>`. Request and response bodies are JSON with `camelCase` names. Times are UTC, with a `Z` suffix.

### AuthService (https://localhost:7023)

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a Patient account |
| POST | `/api/auth/login` | Public | Returns a JWT and the user |
| POST | `/api/admin/doctors` | Admin | Create a Doctor account |
| POST | `/api/users` | Admin | Create a user |
| GET | `/api/users` | Admin | List users (optional `role` filter) |
| GET | `/api/users/{id}` | Admin | Get one user |
| PUT | `/api/users/{id}` | Admin | Update a user |
| DELETE | `/api/users/{id}` | Admin | Delete a user (refused when still in use) |
| GET | `/api/membership-plans` | Signed in | List plans. `?includeInactive=true` is honored for Admin only |
| GET | `/api/membership-plans/search` | Admin | Paged search: `term`, `isActive`, `page`, `pageSize` |
| GET | `/api/membership-plans/{id}` | Signed in | Get one plan |
| POST | `/api/membership-plans` | Admin | Create a plan (`201` with `Location`) |
| PUT | `/api/membership-plans/{id}` | Admin | Update a plan, including reactivating it |
| DELETE | `/api/membership-plans/{id}` | Admin | Deactivate a plan (`204`) |
| POST | `/api/memberships` | Patient | Subscribe to a plan (`201`) |
| GET | `/api/memberships` | Admin | Paged list: `page`, `pageSize` |
| GET | `/api/memberships/search` | Admin | Paged search: `term`, `status`, `planId`, `page`, `pageSize` |
| GET | `/api/memberships/me` | Patient | The caller's memberships |
| GET | `/api/memberships/{id}` | Admin or owner | Get one membership |
| PUT | `/api/memberships/{id}` | Admin | Change the plan or end date |
| DELETE | `/api/memberships/{id}` | Admin or owner | Cancel a membership (`204`) |
| GET | `/api/internal/users?ids=` | Service key | User summaries for the aggregate service |
| GET | `/health` | Public | Health check |

Register body:

```json
{ "fullName": "Test Patient", "email": "patient@example.com", "password": "Passw0rd123" }
```

Validation (name, email format and length, password length) is enforced by the API's validation attributes and mirrored in the UI. Emails are trimmed, lowercased and unique in the database.

Login response:

```json
{
  "accessToken": "<jwt>",
  "expiresAtUtc": "2026-10-15T06:18:06Z",
  "user": { "id": "...", "fullName": "Test Patient", "email": "patient@example.com", "role": "Patient" }
}
```

Paged responses look like this:

```json
{ "items": [], "totalCount": 0, "page": 1, "pageSize": 10, "totalPages": 0 }
```

`pageSize` has a maximum of 100.

### AppointmentService (https://localhost:7259)

| Method | Route | Role | Description |
|---|---|---|---|
| POST | `/api/slots` | Doctor | Create a slot |
| GET | `/api/slots` | Signed in | Open, future slots |
| GET | `/api/slots/available` | Signed in | Same list (older alias) |
| GET | `/api/slots/mine` | Doctor | The doctor's upcoming slots |
| GET | `/api/slots/{id}` | Signed in | Get one slot |
| PUT | `/api/slots/{id}` | Doctor | Change the times (also allowed when booked) |
| DELETE | `/api/slots/{id}` | Doctor | Delete an open slot that never had a booking (`204`) |
| POST | `/api/appointments` | Patient | Book a slot (`201`) |
| GET | `/api/appointments` | Signed in | Appointments scoped to the caller's role |
| GET | `/api/appointments/my` | Patient | The patient's appointments |
| GET | `/api/appointments/doctor` | Doctor | Bookings on the doctor's slots |
| GET | `/api/appointments/{id}` | Owner, doctor or admin | Get one appointment |
| PUT, DELETE | `/api/appointments/{id}` | Patient | Cancel (the appointment is kept as history) |
| POST | `/api/appointments/{id}/cancel` | Patient | Cancel (older alias) |
| GET | `/health` | Public | Health check |

Create-slot body (the doctor comes from the token):

```json
{ "startTime": "2026-11-12T05:00:00Z", "endTime": "2026-11-12T05:30:00Z" }
```

Book body (the patient comes from the token):

```json
{ "slotId": "<slot guid>" }
```

### AggregateService (https://localhost:7300)

| Method | Route | Role | Description |
|---|---|---|---|
| GET | `/api/aggregate/appointments` | Patient, Doctor | Appointments with the other party's email |
| GET | `/health` | Public | Health check |

```json
{
  "items": [ { "id": "...", "patientName": "...", "patientEmail": "...", "doctorName": "...", "doctorEmail": "..." } ],
  "warnings": []
}
```

### Status codes

| Code | Meaning in this API |
|---|---|
| 200, 201, 204 | Success, created, no content |
| 400 | Invalid input: validation failure, bad time range, slot in the past |
| 401 | Missing, expired or tampered token, wrong issuer, or wrong login credentials |
| 403 | Signed in, but the role is not allowed |
| 404 | Not found. Also returned for someone else's data, so ids are not revealed |
| 409 | Conflict: email exists, slot overlap, already booked, membership rules |
| 502, 503 | Aggregate service: an upstream service answered badly or is unavailable |
| 500 | Unexpected error. Details are logged, and the client gets a generic message |

Business errors use this body. The `traceId` also appears in the server log:

```json
{ "status": 409, "message": "This slot has already been booked.", "traceId": "0HNG..." }
```

Input validation failures use the standard ASP.NET `ProblemDetails` format with an `errors` object.

---

## How authentication works

1. The user logs in at AuthService. The password is verified against its BCrypt hash.
2. AuthService returns a signed JWT with the claims `sub` (user id), `email`, `name`, `role`, `jti`, `nbf`, `exp`, `iss` and `aud`.
3. The client sends the token in the `Authorization: Bearer` header.
4. Every service validates the signature, issuer, audience and lifetime (with a 30 second clock skew) using the shared secret, then enforces `[Authorize(Roles = ...)]`.

A JWT is signed, not encrypted: anyone can read the payload, so no secrets go in it, but nobody can change it without breaking the signature. Login returns one generic message for an unknown email and for a wrong password, so attackers cannot discover which emails have accounts.

---

## AggregateService (BFF)

**What it does**

- Calls AppointmentService with the **user's own JWT** (`/api/appointments/my` or `/api/appointments/doctor`).
- Collects the distinct patient and doctor ids and asks AuthService for their summaries in batches of 50, using the **`X-Service-Key`** header.
- Merges the results into one response.

**Failure behavior**

| Failing service | Result |
|---|---|
| AuthService (enrichment) | `200`, the emails are `null`, and a `warnings` entry explains it. The failure is logged with the service name |
| AppointmentService (essential data) | `503` or `502` with a clear message and a `traceId` |
| A bad service key | Never returned to the browser as `401`. A `401` would make the React app sign the user out for a server configuration problem |

**Design notes**

- The outbound clients retry and use a circuit breaker. Retries are safe because the aggregator only reads.
- Each client class is the only place that knows the other service's URLs, so an endpoint rename touches one file.
- The internal AuthService endpoint is protected by the service key (compared in constant time), but it must also not be reachable from the internet. Block `/api/internal/*` at the edge in production.
- The aggregate service owns no SQL and no booking rules. It is not a gateway and not a rate limiter.

---

## Error handling

- Expected business errors inherit `AppException`, which carries an HTTP status. Examples: `SlotAlreadyBookedException` (409), `SlotNotFoundException` (404).
- A global middleware, registered first in the pipeline, catches everything:
  - an `AppException` is logged as a warning and returned with its own status and message
  - any other exception is logged as an error with the full stack trace, and the client receives a generic `500` message
- Every error response carries a `traceId`. The same id is written to the server log, and the React app shows it as a "Reference" in the error toast, so a reported problem can be found in the logs.
- Writes that touch several rows (booking, cancelling, memberships) run inside one stored procedure transaction with `SET XACT_ABORT ON`, so a crash cannot leave half-finished data.
- A new error type is one new class that inherits `AppException`. The middleware never changes.

---

## Concurrency and double-booking protection

Booking has three independent layers:

1. **Friendly check in the service.** If the slot is already marked booked, the user gets a clear `409` right away.
2. **Atomic claim in the stored procedure.** The procedure runs `UPDATE Slots SET IsBooked = 1 WHERE Id = @id AND IsBooked = 0` and inserts the appointment in one transaction. When two patients click at the same moment, exactly one sees "1 row affected". The other gets `409`.
3. **A filtered unique index** on `Appointments(SlotId) WHERE Status = 'Booked'`. Even a bug in the code cannot create two active bookings for one slot, while cancelled history stays allowed.

The same idea protects other rules: overlapping slots for one doctor are rejected inside a locking transaction, and a membership allows only one active subscription per user through a filtered unique index. Application code gives good messages. Database constraints give the guarantee.

---

## Memberships

**Plans** (managed by Admin): name, description, price (`decimal(10,2)`, shown in PKR in the UI), duration in days, and the maximum number of active bookings.

**Memberships** (a patient's subscription): start date, end date and a status of `Active`, `Expired` or `Cancelled`.

| Rule | Behavior |
|---|---|
| One active membership per patient | A second subscription returns `409` until the first is cancelled or ends |
| Expiry is calculated | A membership stored as `Active` whose end date has passed is reported as `Expired` by the SQL function that reads it. No background job is needed |
| Deleting a plan | `DELETE` deactivates it. Existing members keep their membership until it ends |
| Deleting a membership | `DELETE` cancels it and keeps the row as history |
| Ownership | A patient can read and cancel only their own memberships. Someone else's membership returns `404` |
| Search | Plans: by name or description and active state. Memberships: by member name, email or plan name, plus status and plan |

Not implemented yet: payments, and enforcing `MaxActiveBookings` when a patient books an appointment. See [Future improvements](#future-improvements).

---

## Database conventions

- **Stored procedures only.** Each repository method calls one procedure through Dapper with `CommandType.StoredProcedure`. All procedure names live as constants in `Data/StoredProcedures.cs`, so no SQL string appears in C#.
- **Naming:** tables and columns in `PascalCase`, procedures as `dbo.usp_<Table>_<Action>` (for example `dbo.usp_Slots_GetByDoctor`). The `sp_` prefix is reserved by SQL Server and is never used.
- **Scripts:** numbered, re-runnable (`CREATE OR ALTER`, `IF NOT EXISTS`). A schema change is a new numbered script.
- **Result codes:** write procedures return a number (for example `0` Succeeded, `1` NotFound, `2` Overlap). A matching C# enum names each number. The numbers in the SQL comments and in the enums must stay in sync.
- **Parameters** are always passed as parameters, never concatenated into SQL, so SQL injection is not possible.
- **UTC everywhere.** A Dapper type handler marks every `DateTime` read from the database as UTC, so JSON dates carry a `Z`.
- **Paging** uses `OFFSET ... FETCH`. Search procedures return two result sets: the total count, then one page of rows.

---

## Frontend

A React and TypeScript single-page app in `welltimes-frontend/`, with a "glass dashboard" design: a deep teal gradient background, a floating dark sidebar, a floating top bar and one large frosted content panel.

### Screens by role

| Role | Screens |
|---|---|
| Everyone | Sign in and register, dashboard |
| Patient | Open slots (book), My appointments (cancel, doctor email), Membership (subscribe, cancel, history) |
| Doctor | Create slot, My slots (edit, delete, who booked), Bookings (patient name and email) |
| Admin | Doctors (create accounts), Plans (create, edit, search, deactivate), Memberships (search, edit, cancel) |

The sidebar menu, the route guards and the dashboard all depend on the signed-in user's role.

### Source layout

```
src/
├── api/          http.ts (the only place that calls fetch), auth.ts, admin.ts,
│                 appointments.ts, aggregate.ts, membership.ts, query.ts
├── auth/         session.ts (saves, loads and expires the login session)
├── components/   AppShell, Sidebar, TopBar, ProtectedRoute, RoleRoute, Button, Input,
│                 Select, Pagination, Alert, Notice, Badge, BarChart, StatCard, ...
├── context/      AuthProvider, ToastProvider, ConfirmProvider and their hooks
├── hooks/        useApiData (loading, error, reload), useDebouncedValue
├── pages/        one file per screen, plus dashboards/ (one dashboard per role)
├── routes/       AppRoutes.tsx
├── utils/        format.ts, stats.ts, slotForm.ts
├── types/        api.ts (TypeScript types that mirror the API)
├── config.ts     reads and validates the VITE_* settings
└── navigation.ts menu items per role
```

### How the frontend is built

- **One HTTP helper.** `request<T>()` attaches the token, understands the server's error format, and turns every failure into an `ApiError` with a readable message and the `traceId`. A `401` on a protected call signs the user out automatically.
- **Auth state in a React context.** The session (token, user, expiry) is stored in `localStorage`, and an expired session is discarded on load.
- **Route guards.** `ProtectedRoute` requires a signed-in user, and `RoleRoute` limits pages by role. These guards are a convenience only. The API's `[Authorize]` attributes are the real protection.
- **Server-side search and paging.** Search boxes are debounced (350 ms), changing a filter resets the page to 1, and the page shows loading, empty and error states.
- **Toasts and a confirmation dialog** in the app's own style (the dialog uses the native `<dialog>` element, so focus stays inside it and Escape closes it). Error toasts show the server's message and the reference code.
- **Local time in, UTC out.** Forms use the user's local time zone and convert to UTC before sending. Dates from the API are shown in local time.
- **Graceful degradation.** My slots keeps working when the aggregate service is down, and shows a notice instead of failing.
- **Accessibility.** Visible keyboard focus, labels on every field, `aria-label`s on icon-only and repeated buttons, and `prefers-reduced-motion` is respected.
- **Design tokens** (colors, font, glass card) live in one place, `src/index.css`.

Reads that need data from both services go through the aggregate service. Booking, cancelling and slot changes go directly to AppointmentService.

---

## SOLID principles in this codebase

| Principle | Where it appears |
|---|---|
| **S** Single Responsibility | Controllers translate HTTP, services hold rules, repositories call procedures, and SQL lives only in `.sql` files. `JwtTokenService` only creates tokens, `BCryptPasswordHasher` only hashes, the middleware only converts exceptions. On the frontend, `http.ts` only does HTTP and pages only arrange components |
| **O** Open/Closed | A new `AppException` subclass needs no change in the middleware. A new result code is a new enum value and a new `case`. A new button variant or menu item is a new entry in a lookup table |
| **L** Liskov Substitution | Any `IPasswordHasher`, `ITokenService` or repository implementation can replace another. Any `AppException` subclass is handled correctly by the middleware |
| **I** Interface Segregation | Small interfaces: `IAccountService` and `IAdminService` are separate, `ISlotRepository` and `IAppointmentRepository` are separate, and each aggregate client interface has one job |
| **D** Dependency Inversion | Constructors take interfaces (`ISqlConnectionFactory`, `IUserRepository`, `TimeProvider`). Only `Program.cs` knows the concrete classes. React pages call `useAuth()`, `useToast()` and `useConfirm()` instead of `fetch` or `localStorage` |

Also used: the options pattern for configuration, DTOs separate from models, and constants for role names.

---

## Manual test walkthrough

Start all three services and the frontend.

### Backend (Swagger)

1. Log in as the seeded admin and confirm the token's `role` is `Admin`.
2. `POST /api/admin/doctors` returns `201`. Log in as that doctor and create a future slot.
3. Register and log in as a patient. List open slots, book one (`201`), and book it again (`409`).
4. Security checks: no token gives `401`. A Patient token on `POST /api/slots` gives `403`. Cancelling someone else's appointment gives `404`.
5. Cancel the appointment: the slot is open again. Cancelling twice gives `409`.
6. As the doctor, edit a booked slot's time. The patient's appointment shows the new time.
7. Membership: list plans, subscribe, subscribe again (`409`), search plans and memberships as admin, and expire a membership through SQL to see it reported as `Expired`.
8. Aggregate: with all services running, the overview includes emails. Stop AuthService: bookings still list, with `null` emails and a warning. Stop AppointmentService: the aggregate service returns `503`.

### Frontend

1. Sign in as each role. The sidebar and dashboard change with the role.
2. Admin: create a plan, search it, edit it, deactivate it, and manage a membership.
3. Patient: subscribe and cancel a membership. Book and cancel an appointment through the glass confirmation dialog.
4. Doctor: create, edit and delete slots. Bookings and My slots show the patient's name and email.
5. Open the browser's Network tab on Bookings: the request goes to the aggregate service (port 7300).
6. Race test: open the app in a normal and an incognito window as two patients, book the same slot in both. One succeeds and the other sees a red toast with a reference code.
7. A doctor opening `/membership-plans` is redirected to the dashboard.
8. Stop AuthService: the membership pages show "Cannot reach the server" with a **Try again** button.

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| The database does not appear in SSMS | SSMS is connected to a different server than the apps use. Connect to `(localdb)\MSSQLLocalDB`, refresh the **Databases** folder, and compare with the connection string |
| `401` on every request between services | The `Jwt` section differs between services, or the token expired. Compare all three `appsettings.json` files and sign in again |
| A role change has no effect | The role is stored inside the token. Sign out and sign in again after changing a role in the database |
| Browser console shows a CORS error | The origin in `Cors:AllowedOrigins` does not match Vite's address exactly. If port 5173 is busy, Vite uses 5174 |
| `net::ERR_CERT_AUTHORITY_INVALID` | Run `dotnet dev-certs https --trust` and restart the browser |
| `Failed to fetch` or `ERR_CONNECTION_REFUSED` | The service is not running, or the port in `.env` differs from `launchSettings.json` |
| The frontend ignores a changed `.env` | Vite reads `.env` at startup. Stop and restart `npm run dev` |
| Contact emails are empty in Bookings | AuthService is unreachable or the service keys differ. Look for the amber notice and the aggregate service log |
| A script fails creating a filtered index | The session needs `QUOTED_IDENTIFIER ON`. Use SSMS, or `sqlcmd -I` |
| An admin login fails after changing the seed password | The seeder never changes an existing account. Delete the admin row and restart AuthService |

---

## Production notes

This project is built for development and learning. Before any real deployment:

- **Secrets.** Never commit the JWT secret, the service key or seed passwords. Use environment variables or a secrets manager (for local work, .NET user secrets).
- **Seed admin.** Remove the `SeedAdmin` section from production configuration and change the password after the first login.
- **TLS and SQL.** Use trusted certificates, remove `TrustServerCertificate=True`, and use least-privilege SQL logins.
- **Swagger.** Keep Swagger and OpenAPI enabled in Development only.
- **Internal API.** Block `/api/internal/*` from outside the network, and keep the service key identical in AuthService and AggregateService.
- **Rate limiting.** Limit login and register attempts at a gateway. The aggregate service is not a rate limiter.
- **Token storage.** The frontend keeps the token in `localStorage`, which any script on the page can read if an XSS flaw exists. A server-set `httpOnly` cookie is the stronger production choice.
- **Dependencies.** Keep NuGet and npm packages updated and fix security warnings.

---

## Known limitations

- A user's role lives inside the token, so a role change takes effect only after the token expires or the user signs in again. There is no refresh token or revocation.
- `DoctorName` and `PatientName` on slots and appointments are snapshots taken when the record is written.
- Users live in AuthService's database and slots and appointments in another. Deleting a user does not cascade, and the user delete refuses users that are still in use.
- A membership's `MaxActiveBookings` is stored and shown, but it is not enforced when booking. There are no payments.
- Moving a booked slot changes the patient's appointment time, but the patient is not notified automatically.
- Search endpoints exist for membership plans and memberships. Other modules list their data without a dedicated search endpoint.
- The aggregate service covers appointment overviews only. It is not a full API gateway.
- Automated tests are limited.

---

## Future improvements

- Enforce `MaxActiveBookings` at booking time through the aggregate service (it asks AuthService for the active plan and AppointmentService for the active booking count).
- Search endpoints for users, slots and appointments, using the same paging conventions as memberships.
- Unit tests for services with fake repositories, which the interface-based design is built for.
- A notification service fed by an `AppointmentBooked` or `AppointmentMoved` event through a message queue (for example RabbitMQ with MassTransit).
- Docker and Docker Compose to start all services and SQL Server with one command. The `/health` endpoints and configuration-based settings are already container-friendly.
- An API gateway (for example YARP) as the single public entry point, with rate limiting.
- Refresh tokens and token revocation, and a "change your password" flow for admin-created doctors.
- Structured logging (for example Serilog) keyed by `traceId`, and a tool such as DbUp to apply the SQL scripts automatically.
