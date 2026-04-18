# Unified Citizen Service Portal

A full-stack web application for citizens to submit and track government service requests.

## Tech Stack
- **Backend**: Node.js, Express, JWT, bcrypt
- **Frontend**: React, React Router, Axios
- **Database**: PostgreSQL

---

## Project Structure
```
FST/
├── backend/          # Express API server
├── frontend/         # React application
└── database.sql      # DB setup script
```

---

## Setup & Run

### 1. PostgreSQL
Database already created: `citizen_portal`
Tables are auto-created on first backend start.

### 2. Backend (Port 8080)
```bash
cd backend
npm start
```

### 3. Frontend (Port 3000)
```bash
cd frontend
npm start
```

---

## Creating an Admin User
1. Register a user via the portal
2. Run this SQL to promote them:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register citizen |
| POST | /api/auth/login | Public | Login |
| POST | /api/requests | Citizen | Submit request |
| GET | /api/requests/my | Citizen | My requests |
| GET | /api/requests/{id} | Authenticated | Request detail |
| GET | /api/requests/all | Admin | All requests |
| PUT | /api/requests/{id}/status | Admin | Update status |

---

## Features
- Citizen registration & JWT login
- Submit service requests (Complaint, Certificate, Application, Inquiry)
- Track request status (Pending → In Progress → Resolved/Rejected)
- Admin panel with status filter and remarks
- Role-based access control

---

## Environment Variables
Backend `.env` file:
```
PORT=8080
DB_HOST=localhost
DB_PORT=5432
DB_NAME=citizen_portal
DB_USER=postgres
DB_PASSWORD=dharun1927
JWT_SECRET=CitizenPortalSecretKey2024_SuperSecure_JWT_Key
```
