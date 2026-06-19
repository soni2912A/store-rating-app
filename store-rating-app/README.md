# StoreRate — FullStack Intern Coding Challenge

## Tech Stack
- **Backend**: Express.js + MySQL
- **Frontend**: React.js + Tailwind CSS v3 + Vite
- **Auth**: JWT (role-based)

## Roles
| Role | Access |
|---|---|
| `system_admin` | Dashboard stats, manage users & stores |
| `normal_user` | Browse stores, submit/modify ratings |
| `store_owner` | View own store dashboard, ratings received |

---

## Setup

### 1. Database

```bash
mysql -u root -p < backend/config/schema.sql
```

Then manually insert a system admin:
```sql
USE store_rating_db;
INSERT INTO users (name, email, password, address, role)
VALUES (
  'Administrator Account Name',
  'admin@example.com',
  '$2a$10$HASH_HERE',  -- use bcrypt hash
  'Admin Address Here',
  'system_admin'
);
```

Or use bcrypt in Node to generate the hash:
```js
const bcrypt = require('bcryptjs');
console.log(await bcrypt.hash('YourPass@1', 10));
```

---

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials and JWT secret
npm install
npm start
# Runs on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## API Endpoints

### Auth
| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| PUT | `/api/auth/password` | Authenticated |

### Admin
| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Stats |
| GET | `/api/admin/users` | List users (filter: name, email, address, role) |
| GET | `/api/admin/users/:id` | User detail |
| POST | `/api/admin/users` | Create user |
| GET | `/api/admin/stores` | List stores |
| POST | `/api/admin/stores` | Create store |

### Normal User
| Method | Path | Description |
|---|---|---|
| GET | `/api/stores` | List stores with user rating |
| POST | `/api/stores/rate` | Submit or update rating |

### Store Owner
| Method | Path | Description |
|---|---|---|
| GET | `/api/owner/dashboard` | Store stats + raters list |

---

## Form Validations
- **Name**: 20–60 characters
- **Address**: Max 400 characters
- **Password**: 8–16 chars, at least 1 uppercase, 1 special character (`!@#$%^&*`)
- **Email**: Standard email format

## Features
- Role-based routing and protection
- Sortable tables (click column headers)
- Store search by name and address
- Interactive star rating (submit + modify)
- Admin can filter users by name, email, address, role
- Store owner sees avg rating + list of users who rated
