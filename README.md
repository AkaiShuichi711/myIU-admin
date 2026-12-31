# myIU Admin Portal

Standalone admin dashboard for managing the myIU university system. Connects to the same PostgreSQL database as the main `myIU` portal but runs as a completely separate application.

See also: [myIU portal README](../myIU/README.md)

---

## Architecture

```
myIU-admin/
├── backend/    :8081   Spring Boot — email/password auth, admin JWT
└── frontend/   :3000   React + Vite — proxies /api → localhost:8081
```

The admin does **not** use Microsoft SSO. Traditional email + password login, separate JWT from the portal.

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 21 (Eclipse Temurin LTS), Spring Boot 3.4.1, Spring Security 6 |
| Auth | Email/password → BCrypt verify → JWT (jjwt 0.12.5) |
| Database | Shared PostgreSQL `myIU_dev` — read/write, no Flyway (schema owned by portal) |
| Cache | Caffeine (L1 in-process) via Spring Cache — `@Cacheable` on hot read paths |
| Async | `@EnableAsync` with bounded `ThreadPoolTaskExecutor` (CPU×2 core / CPU×4 max) |
| Frontend | React 18, TypeScript, Vite 5, TailwindCSS 3 |
| Frontend libs | TanStack React Query v5, Axios, Lucide React, react-world-flags |

---

## Features

| Module | Description |
|---|---|
| **Users** | List, search, filter by role/status; edit name/roles; activate/deactivate; bulk-add up to 50 users manually; delete (cascades through everything that user created — courses, grades, form templates, etc.) |
| **Courses** | Create, edit, toggle active, assign lecturer, delete |
| **Enrollments** | Browse course groups and group members |
| **Grades** | Browse course grades per student |
| **Forms** | Manage form templates (CRUD, toggle active); review student submissions (approve/reject with reason) |
| **Notifications** | Broadcast system notifications to all users; browse notification history |
| **Sessions** | Monitor every portal user's login sessions across the whole system; revoke any session. Shows province/district/ward when the portal user granted browser GPS permission at login, otherwise falls back to IP-based city/country |
| **Support** | List support tickets, update status/response |
| **Dashboard** | KPI tiles — total/active users, students, lecturers, courses, open tickets, active sessions, pending forms |
| **Files** | Multipart upload for form template attachments; local mode uses `UPLOAD_DIR`, hosted mode uses a shared Neon Object Storage bucket; download URLs point at the portal backend's storage endpoint |

---

## Local setup

For the recommended full-stack container environment, use the sibling Portal repository:

```powershell
cd ..\myIU
.\scripts\dev.ps1
```

This starts Admin together with the Portal backend/frontend and a disposable local PostgreSQL 16 database. Admin is also available directly from `http://localhost:3000`; the Admin API is `http://localhost:8081`.

### Prerequisites

- **Java 21** — Eclipse Temurin LTS (`C:\Program Files\Eclipse Adoptium\jdk-21.0.11.10-hotspot`)
- Node.js 18+
- myIU portal backend must have run at least once to create the DB schema via Flyway

> **Important on Windows:** Lombok is incompatible with JDK 26+. Always run Maven with JDK 21:
> ```powershell
> $env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.11.10-hotspot"
> $env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
> ```

### 1. Backend

```powershell
cd backend
copy .env.example .env    # if .env doesn't exist yet

$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.11.10-hotspot"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
.\mvnw.cmd clean spring-boot:run
# → http://localhost:8081
```

On first start, `DataInitializer` creates one admin account only when the admin table is empty. Supply `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` through the local environment if you do not want the local-only defaults from `application-local.yml`. Production has no default credentials; both values are required when creating the first account.

> The seed values are read only when the first admin account is created. Changing them later does not change an existing account. The Admin UI currently has no password-change flow; do not delete production admin rows or share credentials to recover access. Use an authorized, reviewed operational recovery procedure.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

Vite proxies all `/api/*` requests to `http://localhost:8081`. The backend must be running before using the frontend.

---

## Authentication

Admin auth is completely separate from the portal's Microsoft SSO.

```
1. POST /api/auth/login  { email, password }
2. Backend: find AdminUser by email → BCrypt verify → generate JWT
3. Frontend: stores token in localStorage as "admin_token"
4. All subsequent requests: Authorization: Bearer <token>
5. JwtAuthFilter validates token on every protected route
```

---

## Environment variables

File: `backend/.env`

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8081` | Server port |
| `DB_URL` | `jdbc:postgresql://localhost:5432/myIU_dev` | PostgreSQL connection |
| `DB_USERNAME` | `postgres` | DB user |
| `DB_PASSWORD` | `postgres` | Local database password |
| `JWT_SECRET` | Local-only profile value | Use a strong, unique value outside local development |
| `ADMIN_FRONTEND_URL` | `http://localhost:3000` | CORS allowed origin |
| `ADMIN_DEFAULT_EMAIL` | Profile-specific | Initial admin email; required in dev/prod when the admin table is empty |
| `ADMIN_DEFAULT_PASSWORD` | Profile-specific | Initial admin password; required in dev/prod when the admin table is empty |
| `ADMIN_DEFAULT_NAME` | `Admin` | Initial admin display name |

## Deployments

The Portal and Admin are separate GitHub repositories. This repository's GitHub Actions workflow builds the Admin frontend and backend on pushes/pull requests to `master`. After the Render Blueprint has been synced once with `autoDeployTrigger: commit`, a commit to `master` deploys the Admin API; Cloudflare Pages builds the frontend from that branch. Deploys do not wait for CI status.

Admin does not apply schema migrations. If an Admin release depends on a database schema change, merge/deploy the Portal migration first. See the [shared deployment and database guide](https://github.com/AkaiShuichi711/myIU/blob/main/docs/DEPLOYMENT.md).

---

## API endpoints

All endpoints except `/api/auth/login` require `Authorization: Bearer <token>`.

```
# Auth
POST   /api/auth/login                          Login — returns JWT + admin name/email

# Users
GET    /api/users                               List (search, role, active, page, size)
GET    /api/users/lecturers                     All active lecturers (for Courses dropdown)
GET    /api/users/{id}                          Get single user
POST   /api/users                               Create user
PUT    /api/users/{id}                          Update user (name, roles, isActive)
PUT    /api/users/{id}/toggle-active            Toggle active status
DELETE /api/users/{id}                          Delete user — cascades through everything they
                                                 created (courses, grades, form templates...);
                                                 409 with a specific reason if somehow still blocked

# Courses
GET    /api/courses                             List (search, active, page, size)
GET    /api/courses/{id}                        Get single course
POST   /api/courses                             Create course
PUT    /api/courses/{id}                        Update course
PUT    /api/courses/{id}/toggle-active          Toggle active status
DELETE /api/courses/{id}                        Delete course

# Enrollments
GET    /api/enrollments/groups                  List course groups (courseId, search, page, size)
GET    /api/enrollments/members                 List group members (courseId, groupId, search, page, size)

# Grades
GET    /api/grades                              List grades (courseId, search, page, size)

# Forms
GET    /api/forms/templates                     List templates (search, active, page, size)
POST   /api/forms/templates                     Create template
PUT    /api/forms/templates/{id}                Update template
PUT    /api/forms/templates/{id}/toggle-active  Toggle active
DELETE /api/forms/templates/{id}                Delete template
GET    /api/forms/submissions                   List submissions (search, status, page, size)
PUT    /api/forms/submissions/{id}/status       Approve or reject submission

# Notifications
GET    /api/notifications                       List (search, type, page, size)
POST   /api/notifications/broadcast             Broadcast to all users

# Sessions
GET    /api/sessions                            List all sessions, newest first (page, size, showRevoked)
GET    /api/sessions/user/{userId}              All sessions for one user
GET    /api/sessions/stats                      { activeSessions, totalSessions }
DELETE /api/sessions/{id}                       Revoke a session

# Support
GET    /api/support                             List tickets (status, search, page, size)
PUT    /api/support/{id}/status                 Update status + response

# Stats
GET    /api/stats                               Dashboard KPI counts

# Files
POST   /api/files/upload                        Multipart upload (form template attachments)
GET    /api/files/{filename}                    Serve an uploaded file (path-traversal guarded)
```

### Pagination

All list endpoints support:
- `page` (0-indexed, default 0)
- `size` (default 20)
- `search` (partial match on relevant fields)

---

## Project structure

```
myIU-admin/
├── backend/
│   ├── src/main/java/com/myiu/admin/
│   │   ├── config/
│   │   │   ├── AsyncConfig.java              # Bounded ThreadPoolTaskExecutor for @Async
│   │   │   ├── CacheConfig.java              # Caffeine CacheManager (L1 in-process cache)
│   │   │   ├── DataInitializer.java          # Creates the configured initial admin on first start
│   │   │   ├── GlobalExceptionHandler.java   # + FK-violation → 409 with a human-readable reason
│   │   │   │                                 #   (e.g. "là người tạo khóa học") instead of a bare 500
│   │   │   ├── PasswordEncoderConfig.java
│   │   │   ├── RequestIdFilter.java          # X-Request-ID correlation header (MDC)
│   │   │   └── SecurityConfig.java           # JWT filter, CORS, security headers
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   ├── CourseController.java
│   │   │   ├── EnrollmentController.java
│   │   │   ├── FileController.java           # Multipart upload; serves via portal's storage URL scheme
│   │   │   ├── FormController.java
│   │   │   ├── GradeController.java
│   │   │   ├── NotificationController.java
│   │   │   ├── SessionController.java        # List/revoke login sessions; reads precise GPS location
│   │   │   │                                 #   fields if the portal user granted browser permission
│   │   │   ├── StatsController.java          # Dashboard KPI counts
│   │   │   ├── SupportController.java        # Support ticket list + status update
│   │   │   └── UserController.java           # DELETE now cascades — see myIU's Gotcha #12
│   │   ├── security/
│   │   │   ├── AdminUserDetailsService.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   └── JwtService.java               # Key cached via @PostConstruct
│   │   ├── entity/
│   │   │   ├── AdminUser.java                # Separate from portal's User entity
│   │   │   ├── AdminNotification.java
│   │   │   ├── Comment.java
│   │   │   ├── Course.java
│   │   │   ├── CourseGrade.java
│   │   │   ├── CourseGroup.java
│   │   │   ├── FormSubmission.java
│   │   │   ├── FormTemplate.java
│   │   │   ├── GroupMember.java
│   │   │   ├── LoginSession.java             # + latitude/longitude/province/district/ward — read-only
│   │   │   │                                 #   mirror; only the portal backend ever writes these
│   │   │   ├── Post.java
│   │   │   ├── SupportTicket.java
│   │   │   └── User.java                     # Portal users (read/write)
│   │   ├── service/
│   │   │   ├── AuthService.java
│   │   │   ├── CourseService.java            # @Cacheable on getById
│   │   │   ├── EnrollmentService.java
│   │   │   ├── FormService.java
│   │   │   ├── GradeService.java
│   │   │   ├── JwtBlacklistService.java      # jti blacklist — revokes token on logout
│   │   │   ├── NotificationService.java
│   │   │   ├── SupportService.java
│   │   │   └── UserService.java              # @Cacheable on getById + lecturers list
│   │   ├── repository/
│   │   └── dto/
│   ├── src/main/resources/
│   │   ├── application.yml                   # HikariCP tuning, GZIP, Caffeine, JPA batch
│   │   └── db/
│   │       └── indexes.sql                   # CREATE INDEX CONCURRENTLY — run once on DB
│   └── .env
└── frontend/
    └── src/
        ├── _auth/
        │   └── LoginPage.tsx
        ├── _root/
        │   └── pages/
        │       ├── index.ts                  # Barrel — exports all pages
        │       ├── DashboardPage.tsx          # KPI tiles (neutral cards, no per-tile rainbow colors)
        │       ├── CoursesPage.tsx
        │       ├── EnrollmentsPage.tsx
        │       ├── FormsPage.tsx
        │       ├── GradesPage.tsx
        │       ├── NotificationsAdminPage.tsx
        │       ├── NotFoundPage.tsx
        │       ├── SessionsPage.tsx           # Shows province/district/ward when the portal user
        │       │                              #   granted GPS permission, else falls back to city/country
        │       ├── SupportPage.tsx
        │       └── UsersPage.tsx              # Bulk delete surfaces the real backend reason on
        │                                      #   failure now, not just a bare count
        ├── components/
        │   └── shared/
        │       ├── index.ts                  # Barrel
        │       ├── ErrorBoundary.tsx
        │       ├── Layout.tsx                # Sidebar, nav, language switcher
        │       ├── Pagination.tsx
        │       └── ProtectedRoute.tsx
        ├── constants/
        │   └── ui.ts                         # Shared enums, limits — category/status colors are
        │                                     #   text-only accents now, not pastel-filled badges
        ├── context/
        │   └── AuthContext.tsx               # Admin auth state (separate from portal)
        ├── lib/
        │   ├── api/
        │   │   └── client.ts                 # Axios instance, proxy /api → :8081
        │   ├── react-query/
        │   │   └── queriesAndMutations.ts    # All TanStack Query hooks, QUERY_KEYS
        │   └── googleTranslate.ts
        └── types/
            └── index.ts                      # All TypeScript interfaces/types
```

> No Excel-based user provisioning anymore — the feature (UI page, `/api/users/provision` endpoint,
> `UserProvisioningService`, Apache POI dependency) was removed entirely from both this repo and the
> portal. Create/deactivate users one at a time from the Users page instead.

---

## Performance notes

- **Caffeine L1 cache** — `getById` for User/Course and `getLecturers()` list are cached for 5 min. Cache is evicted on mutations.
- **N+1 prevention** — `GradeService` and `EnrollmentService` hoist shared lookups before stream operations.
- **JWT key caching** — `JwtService` builds `SecretKey` once at startup via `@PostConstruct` instead of rebuilding on every request.
- **HikariCP** — pool sized to 20 max connections with proper timeouts.
- **GZIP** — server-side response compression enabled.
- **Database indexes** — run `db/indexes.sql` once on the target database (uses `CREATE INDEX CONCURRENTLY` — no downtime).

---

## Security headers

`SecurityConfig` sets: `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Content-Security-Policy`, `Referrer-Policy`, `Permissions-Policy`.

`RequestIdFilter` adds `X-Request-ID` (UUID) to every request/response and puts it in MDC for log correlation.

---

## Notes

- **No Flyway in admin backend.** Schema is created by the portal's Flyway migrations (`myIU/backend/src/main/resources/db/migration/`). The admin backend sets `ddl-auto: none`. **Always run the portal backend first** on a fresh DB so the schema exists before starting the admin backend.
- **Roles stored without ROLE_ prefix** in the `users` table (`student`, `lecturer`). The portal's `UserDetailsServiceImpl` adds the prefix for Spring Security. Admin just reads the raw values.
- **`is_active`** controls whether a portal user can log in. Deactivating from the admin UI sets this to `false`.
- **Provisioned users** don't have a password — they log into the portal via Microsoft SSO, not via admin credentials.
- **Admin backend runs on port 8081 — it must be started separately.** The portal backend (`:8080`) does not start or depend on the admin backend. If the admin frontend shows a "Network Error" when creating users, the admin backend (`myIU-admin/backend`) is not running.
- **`@Transactional(readOnly = true)` on CourseService** — `spring.jpa.open-in-view: false` is set, so `CourseService.getAll()` and `CourseService.getById()` must have `@Transactional(readOnly = true)` to avoid `LazyInitializationException` when traversing JPA relations. If you add a service method that reads related entities, annotate it too.
- **`GradeService` — avoid N+1 on course name** — resolve course names per-row inside the stream, not from a single cached `Course` object outside the stream. The old pattern looked up course name once and reused it for all rows (wrong when a grade query spans multiple courses).
- **Bulk delete uses `Promise.allSettled`** — the frontend sends one `DELETE` per item and waits for all to settle (not `Promise.all`). This means a partial failure is shown in the UI instead of aborting the whole batch. Keep this behavior — changing to `Promise.all` will break bulk-delete UX. It also now surfaces the *actual* backend reason per failure (deduped across items), not just a bare count — see `GlobalExceptionHandler.handleDataIntegrity()`.
- **User deletion cascades** (portal migration `V11__cascade_user_deletes.sql`) — deleting a user deletes everything they created too: courses, course groups, course posts, grades they entered, form templates, plus their own form submissions/support tickets. This intentionally affects *other* users' data (deleting a lecturer deletes their course and every enrolled student's grades in it). If `DELETE /api/users/{id}` still 409s, `GlobalExceptionHandler` returns the specific FK reason (e.g. "là người tạo khóa học") instead of a generic 500 — read that message rather than assuming the delete is broken.
- **`LoginSession.province/district/ward`** are read-only from this backend's point of view. Only the portal backend writes them (via opt-in browser GPS + Nominatim reverse geocoding after login) — the admin `SessionController` just displays whatever's already there. `null` is normal and expected whenever the portal user denied the location permission prompt; don't "fix" it by trying to populate these fields from here.
