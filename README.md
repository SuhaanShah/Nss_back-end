# 🏛️ NSS Volunteer & CoComm Management System — Backend API

A production-ready RESTful API backend for managing **NSS (National Service Scheme) Volunteers**, **CoComm (Coordinating Committee) Members**, **Events**, and **Participation Records**. Features JWT authentication, advanced search/filter, pagination, and dashboard analytics.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB (Mongoose ODM) |
| Authentication | JWT (jsonwebtoken + bcryptjs) |
| Validation | express-validator |
| Logging | Morgan |
| Dev Server | Nodemon |

---

## 📁 Project Structure

```
nss_task/
├── server.js                          # Entry point — Express app setup
├── config/
│   └── db.js                          # MongoDB connection
├── models/
│   ├── User.js                        # Admin model (bcrypt password hashing)
│   ├── Volunteer.js                   # Volunteer model (text index + virtuals)
│   ├── CoCommMember.js                # CoComm model (role enum)
│   ├── Event.js                       # Event model (volunteer assignments)
│   └── ParticipationRecord.js         # Participation model (compound unique index)
├── controllers/
│   ├── authController.js              # Register, Login, Get Current User
│   ├── volunteerController.js         # Volunteer CRUD + search/filter
│   ├── cocommController.js            # CoComm CRUD + search/filter
│   ├── eventController.js             # Event CRUD + volunteer assign/unassign
│   ├── participationController.js     # Participation CRUD + volunteer history
│   └── dashboardController.js         # Analytics & aggregation endpoints
├── routes/
│   ├── auth.js
│   ├── volunteers.js
│   ├── cocomm.js
│   ├── events.js
│   ├── participation.js
│   └── dashboard.js
├── middleware/
│   ├── auth.js                        # JWT Bearer token verification
│   ├── errorHandler.js                # Global error normalization
│   └── validate.js                    # express-validator result handler
├── validators/
│   ├── authValidator.js
│   ├── volunteerValidator.js
│   ├── cocommValidator.js
│   ├── eventValidator.js
│   └── participationValidator.js
├── utils/
│   └── ApiResponse.js                 # Standardized response helper
├── .env.example                       # Environment variable template
├── .gitignore
└── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/nss-volunteer-management.git
cd nss-volunteer-management
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your values:
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/nss_management
# JWT_SECRET=your_secret_key_here
# JWT_EXPIRE=24h
```

### 4. Start the Server
```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

The server will start at `http://localhost:5000`

---

## 🔐 Authentication

The API uses **JWT (JSON Web Token)** authentication for admin access.

- **Public routes** (GET) — No token required
- **Protected routes** (POST, PUT, DELETE) — Require `Authorization: Bearer <token>` header

### Auth Flow:
1. Register an admin → `POST /api/auth/register`
2. Login → `POST /api/auth/login` → Receive JWT token
3. Use token in `Authorization` header for protected routes

---

## 📋 API Endpoints (30 Total)

### 🔑 Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| POST | `/register` | ✗ | Register a new admin |
| POST | `/login` | ✗ | Login and get JWT token |
| GET | `/me` | ✓ | Get current logged-in user |

**Register Request:**
```json
POST /api/auth/register
{
  "name": "Admin User",
  "email": "admin@nss.org",
  "password": "admin123"
}
```

**Login Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "...",
      "name": "Admin User",
      "email": "admin@nss.org",
      "role": "admin"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 👥 Volunteers — `/api/volunteers`

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| GET | `/` | ✗ | List all volunteers |
| GET | `/:id` | ✗ | Get volunteer with participation history |
| POST | `/` | ✓ | Create a volunteer |
| PUT | `/:id` | ✓ | Update a volunteer |
| DELETE | `/:id` | ✓ | Delete volunteer + cascade records |

**Query Filters:**
```
GET /api/volunteers?department=CS
GET /api/volunteers?year=2
GET /api/volunteers?search=john
GET /api/volunteers?minParticipation=3
GET /api/volunteers?page=1&limit=10
```

**Create Volunteer:**
```json
POST /api/volunteers
{
  "name": "Rahul Sharma",
  "email": "rahul@college.edu",
  "phone": "+919876543210",
  "department": "CS",
  "year": 2,
  "rollNumber": "CS2024001"
}
```

---

### 🏢 CoComm Members — `/api/cocomm`

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| GET | `/` | ✗ | List all members |
| GET | `/:id` | ✗ | Get single member |
| POST | `/` | ✓ | Create a member |
| PUT | `/:id` | ✓ | Update a member |
| DELETE | `/:id` | ✓ | Delete a member |

**Available Roles:** `President`, `Vice President`, `Secretary`, `Joint Secretary`, `Treasurer`, `Technical Head`, `Creative Head`, `PR Head`, `Event Coordinator`, `Member`

**Query Filters:**
```
GET /api/cocomm?department=ECE
GET /api/cocomm?role=President
GET /api/cocomm?search=priya
```

**Create CoComm Member:**
```json
POST /api/cocomm
{
  "name": "Priya Patel",
  "email": "priya@college.edu",
  "department": "ECE",
  "role": "Secretary",
  "year": 3,
  "rollNumber": "ECE2023015"
}
```

---

### 📅 Events — `/api/events`

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| GET | `/` | ✗ | List all events |
| GET | `/:id` | ✗ | Get event with assigned volunteers |
| POST | `/` | ✓ | Create an event |
| PUT | `/:id` | ✓ | Update an event |
| DELETE | `/:id` | ✓ | Delete an event |
| POST | `/:id/assign` | ✓ | Assign volunteers to event |
| DELETE | `/:id/unassign/:volunteerId` | ✓ | Remove volunteer from event |

**Create Event:**
```json
POST /api/events
{
  "title": "Blood Donation Camp",
  "description": "Annual blood donation drive",
  "date": "2025-03-15T09:00:00.000Z",
  "location": "College Auditorium",
  "maxVolunteers": 50
}
```

**Assign Volunteers:**
```json
POST /api/events/:id/assign
{
  "volunteerIds": ["volunteer_id_1", "volunteer_id_2"]
}
```

---

### 📊 Participation Records — `/api/participation`

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| GET | `/` | ✗ | List all records |
| GET | `/:id` | ✗ | Get single record |
| POST | `/` | ✓ | Create a record |
| PUT | `/:id` | ✓ | Update (mark attendance) |
| DELETE | `/:id` | ✓ | Delete a record |
| GET | `/volunteer/:volunteerId` | ✗ | Full volunteer history |

**Create Participation Record:**
```json
POST /api/participation
{
  "volunteer": "volunteer_object_id",
  "event": "event_object_id",
  "attended": true,
  "remarks": "Helped with registration desk"
}
```

**Volunteer History Response:**
```json
{
  "success": true,
  "message": "Participation history for Rahul Sharma",
  "data": {
    "volunteer": { "id": "...", "name": "Rahul Sharma", ... },
    "records": [ ... ],
    "stats": {
      "totalEvents": 8,
      "attendedEvents": 6,
      "missedEvents": 2,
      "attendancePercentage": 75.00
    }
  }
}
```

---

### 📈 Dashboard — `/api/dashboard`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats` | Overall system statistics |
| GET | `/attendance` | Attendance % per volunteer |
| GET | `/top-volunteers` | Top volunteers by participation |
| GET | `/department-breakdown` | Volunteer count per department |

**Stats Response:**
```json
{
  "success": true,
  "message": "Dashboard statistics fetched",
  "data": {
    "totalVolunteers": 150,
    "activeVolunteers": 142,
    "inactiveVolunteers": 8,
    "totalCoCommMembers": 12,
    "activeCoCommMembers": 12,
    "totalEvents": 25,
    "totalParticipationRecords": 890,
    "overallAttendancePercentage": 82.47
  }
}
```

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────────────┐       ┌─────────────┐
│    User      │       │ ParticipationRecord │       │    Event     │
│  (Admin)     │       │                     │       │              │
├─────────────┤       ├─────────────────────┤       ├─────────────┤
│ name         │       │ volunteer (ref)  ◄──┼───┐   │ title        │
│ email        │       │ event (ref)     ◄───┼─┐ │   │ description  │
│ password     │       │ attended            │ │ │   │ date         │
│ role         │       │ remarks             │ │ │   │ location     │
└─────────────┘       └─────────────────────┘ │ │   │ maxVolunteers│
                        Unique: {volunteer,    │ │   │ assignedVol[]│
                                 event}        │ │   │ createdBy    │
                                               │ │   └──────────────┘
                                               │ │
┌──────────────┐                               │ │   ┌──────────────┐
│  Volunteer   │◄──────────────────────────────┘ │   │ CoCommMember │
├──────────────┤                                 │   ├──────────────┤
│ name         │◄────────────────────────────────┘   │ name         │
│ email        │                                     │ email        │
│ phone        │                                     │ phone        │
│ department   │                                     │ department   │
│ year         │                                     │ role         │
│ rollNumber   │                                     │ year         │
│ joinedAt     │                                     │ rollNumber   │
│ isActive     │                                     │ joinedAt     │
└──────────────┘                                     │ isActive     │
                                                     └──────────────┘
```

---

## ✨ Key Features

- **JWT Authentication** — Secure admin access with Bearer tokens
- **Input Validation** — express-validator on every mutating endpoint
- **Search & Filter** — By department, year, name, role, participation count
- **Pagination** — All list endpoints support `?page=` and `?limit=`
- **Aggregation Pipelines** — Dashboard stats computed server-side via MongoDB aggregations
- **Attendance Tracking** — Per-volunteer attendance percentage calculation
- **Cascade Deletes** — Deleting a volunteer removes associated participation records
- **Duplicate Prevention** — Compound unique index prevents duplicate participation entries
- **Standardized Responses** — Consistent `{ success, message, data }` format
- **Global Error Handling** — Mongoose errors, JWT errors, and validation errors normalized

---

## 🧪 Testing

Use **Postman** or **Thunder Client** to test the API endpoints.

### Suggested Test Flow:
1. `POST /api/auth/register` — Create an admin account
2. `POST /api/auth/login` — Get JWT token
3. `POST /api/volunteers` — Create volunteers (with token)
4. `POST /api/cocomm` — Create CoComm members (with token)
5. `POST /api/events` — Create events (with token)
6. `POST /api/events/:id/assign` — Assign volunteers to events
7. `POST /api/participation` — Create participation records
8. `PUT /api/participation/:id` — Mark attendance
9. `GET /api/dashboard/stats` — View dashboard analytics
10. `GET /api/volunteers?department=CS` — Test search/filter

---

## 📄 License

ISC

---

*Built with ❤️ for NSS Technical Task*
