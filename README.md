# myIU Admin Portal

Standalone admin portal for managing the myIU university system. Connects to the same PostgreSQL database as the main `myIU` portal.

---

## Stack
| Layer    | Technology |
|----------|------------|
| Backend  | Java 21, Spring Boot 3.4.1, Spring Security 6, JWT |
| Frontend | React 18, TypeScript, Vite 5, TailwindCSS 3 |
| Database | Shared PostgreSQL with myIU (read/write, no Flyway here) |

---

## Features
| Module | What it does |
|--------|-------------|
| **Users** | List, search, filter by role/status, edit name/roles, activate/deactivate |
| **Provision** | Upload Excel to create or deactivate users in bulk |
| **Courses** | Create, edit, toggle active, delete courses — assigns lecturer |
| **Posts** | Browse all posts with engagement stats, delete for moderation |
| **Dashboard** | Stats overview + recent activity |

---

## Getting Started

### Prerequisites
- Java 21+, Node.js 18+
- myIU backend must have run at least once to create the DB schema

### 1. Backend
```powershell
cd backend
copy .env.example .env
# Edit .env with your DB credentials + JWT_SECRET
.\mvnw.cmd spring-boot:run
# → http://localhost:8081
```

Default admin account is created automatically on first start:
- Email: `admin@iu.edu.vn`
- Password: `Admin@123`

> **Change the password** after first login via your DB tool.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

---

## API Endpoints

```
POST   /api/auth/login                  Public — returns JWT
GET    /api/dashboard/stats             Dashboard aggregate stats
GET    /api/users                       List users (search, role, active, page)
GET    /api/users/lecturers             All active lecturers (for course dropdown)
GET    /api/users/:id                   Get user
PUT    /api/users/:id                   Update user (name, roles, isActive)
PUT    /api/users/:id/toggle-active     Toggle active status
POST   /api/provision/upload            Upload Excel file
GET    /api/courses                     List courses (search, active, page)
GET    /api/courses/:id                 Get course
POST   /api/courses                     Create course
PUT    /api/courses/:id                 Update course
DELETE /api/courses/:id                 Delete course
PUT    /api/courses/:id/toggle-active   Toggle active status
GET    /api/posts                       List posts with engagement counts
DELETE /api/posts/:id                   Delete post (moderation)
```

All endpoints except `/api/auth/login` require `Authorization: Bearer <token>`.
