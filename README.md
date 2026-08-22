# ⚡ Dayflow HRMS — Next-Gen Human Resource Management System

> **Odoo NMIT Hackathon 2026**  
> A modern, full-stack Human Resource Management System (HRMS) built with React 19, Vite 8, Node.js Express 5, and MongoDB.

---

## 🌟 Overview

**Dayflow HRMS** is an enterprise-grade workforce management platform designed to streamline human resource workflows across organizations. It provides real-time shift tracking, role-based dashboards, collaborative leave approval pipelines, automated salary calculations, and employee directory management.

---

## 🚀 Key Features & Modules

### 1. 🔐 Authentication & Role-Based Access Control (RBAC)
- **Multi-Role System**: Distinct permissions for `Admin` / `HR Officer` and `Employee`.
- **Secure Authentication**: JWT token authentication via HttpOnly cookies and Bearer headers.
- **Onboarding Flow**: Self-registration with email verification and pre-seeded quick-demo logins.
- **Route & Component Guards**: Role-based access protection on both client (`ProtectedRoute`, `RoleBasedGuard`) and API layer (`authMiddleware`, `roleGuard`).

### 2. 📊 Interactive Dashboards
- **Employee Portal**: Quick shift check-in/out widgets, recent activity feed, pending leave status, and quick payroll summary.
- **Admin & HR Dashboard**: Organization-wide metrics (total headcount, presence count, pending approvals, monthly payroll volume) and real-time operational alerts.

### 3. ⏱️ Attendance & Time Tracking
- **Live Punch Clock**: Real-time Check In / Check Out with active work-duration timer.
- **Automated Calculations**: Calculates total daily work duration and auto-classifies Half-day / Present / Absent shifts.
- **Employee Attendance Log**: Daily and weekly views of shift logs.
- **Admin Attendance Overview**: Organization-wide attendance search, date filters, and live employee presence tracker.

### 4. 🏖️ Leave & Time-Off Management
- **Leave Application**: Support for **Paid Leave**, **Sick Leave**, and **Unpaid Leave** with date range selection and remarks.
- **Admin Approval Pipeline**: Review pending leave requests, approve or reject with custom administrative comments.
- **Quota & Balance Tracking**: Dynamic synchronization with employee records.

### 5. 💰 Payroll & Salary Management
- **Employee Payslip Portal**: Read-only breakdown of base salary, allowances (HRA, transport, performance), deductions (tax, PF, insurance), and net pay.
- **Payslip Modal**: Detailed itemized payslip view with download/print capability.
- **Admin Payroll Control**: Full salary structure management, adjustable allowance/deduction configs, and batch payroll generation.

### 6. 👤 Employee Profile & Directory
- **Comprehensive Profile**: Personal details, contact information, emergency contacts, job info, department, and banking data.
- **Self-Service Editing**: Modal-based profile updater for employee details.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, Vite 8, React Router v7, Axios, Modern Vanilla CSS Design System |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB |
| **Database** | MongoDB / Local Mongo with automatic `mongodb-memory-server` fallback |
| **Security & Auth** | JWT (JSON Web Tokens), Bcrypt password hashing, Cookie-Parser, CORS |
| **Tooling & Linter** | Oxlint, TypeScript / TSX, Nodemon, Concurrently |

---

## 📁 Project Structure

```
odoo-nmit-2026/
├── client/                     # Vite + React Frontend (Port 5173)
│   ├── src/
│   │   ├── components/         # Reusable UI & Route Guards (ProtectedRoute, RoleBasedGuard)
│   │   ├── context/            # AuthContext & global state
│   │   ├── features/
│   │   │   ├── attendance/     # Punch-in widget, attendance history, admin logs
│   │   │   ├── auth/           # SignIn, SignUp, EmailVerification pages
│   │   │   ├── dashboard/      # Employee and Admin dashboards
│   │   │   ├── leaves/         # Leave apply forms, admin approval interface
│   │   │   ├── payroll/        # Salary breakdowns, payslips, admin payroll
│   │   │   └── profile/        # Employee profile cards and edit modals
│   │   ├── index.css           # Global unified design system & theme variables
│   │   ├── App.css             # Sidebar layout & navigation styling
│   │   ├── App.jsx             # Main router configuration
│   │   └── main.jsx            # Entry point
│   ├── package.json
│   └── vite.config.js          # API proxy (/api → http://localhost:3001)
│
├── server/                     # Express REST API (Port 3001)
│   ├── src/
│   │   ├── config/             # DB connection (Local MongoDB + In-Memory Fallback)
│   │   ├── middlewares/        # JWT authMiddleware, roleGuard, errorHandler
│   │   └── modules/
│   │       ├── attendance/     # Attendance controller, model, routes
│   │       ├── auth/           # Auth controller, user model, auth routes
│   │       ├── employee/       # Employee profile controller, model, routes
│   │       ├── leave/          # Leave controller, model, routes
│   │       └── payroll/        # Payroll controller, model, routes
│   ├── server.js               # Express application entry
│   ├── seed.js                 # Database seed script with demo users
│   └── package.json
│
├── specs/                      # Hackathon specifications, rules & wireframes
├── package.json                # Root orchestration package
└── README.md
```

---

## ⚡ Quick Start & Installation

### 1. Prerequisites
- **Node.js**: v18+ (v20+ recommended)
- **npm**: v9+
- *(Optional)* **MongoDB**: Local MongoDB on `mongodb://127.0.0.1:27017` (If MongoDB is not running locally, the server automatically boots an **In-Memory MongoDB** instance).

### 2. Installation

Clone the repository and install all dependencies:

```bash
# 1. Install root dependencies
npm install

# 2. Install client and server dependencies
npm run install:all
```

### 3. Environment Configuration

Create a `.env` file in the `server/` directory (or use default configuration):

```env
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/dayflow
JWT_SECRET=super_secret_jwt_key_dayflow_hrms_2026_secure_random_key_value
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 4. Database Seeding (Optional)

To populate the database with realistic demo employees, attendance records, leaves, and payroll structures:

```bash
npm run seed
```

### 5. Running the Application

Start both the Backend API and Frontend Client concurrently:

```bash
npm run dev
```

- 🌐 **Client App**: [http://localhost:5173](http://localhost:5173)
- 🚀 **Server API**: [http://localhost:3001/api/health](http://localhost:3001/api/health)

---

## 🔑 Demo Credentials

For quick testing and evaluation, use any of the pre-configured accounts:

| Role | Email | Password | Access Level |
|---|---|---|---|
| 👑 **Admin / CTO** | `admin@dayflow.internal` | `password123` | Full administrative control, all approvals, payroll control |
| 👑 **HR Head** | `hr@dayflow.internal` | `password123` | Employee management, leaves approval, attendance logs |
| 👤 **Employee** | `alex.rivera@dayflow.internal` | `password123` | Personal punch clock, leave requests, personal payslips |

*(Quick demo buttons are also integrated directly into the Sign-In page for 1-click access)*.

---

## 📡 API Endpoints Overview

| Module | Method | Endpoint | Description | Access |
|---|---|---|---|---|
| **Health** | `GET` | `/api/health` | API & Database connectivity check | Public |
| **Auth** | `POST` | `/api/auth/signup` | Register new employee / admin | Public |
| **Auth** | `POST` | `/api/auth/signin` | User login & token generation | Public |
| **Auth** | `GET` | `/api/auth/me` | Current session user verification | Authenticated |
| **Auth** | `POST` | `/api/auth/logout` | Clear session cookie | Authenticated |
| **Employee** | `GET` | `/api/employee/profile` | Get current user's profile | Authenticated |
| **Employee** | `PUT` | `/api/employee/profile` | Update profile information | Authenticated |
| **Employee** | `GET` | `/api/employee/all` | Get all employees directory | Admin / HR |
| **Attendance** | `POST` | `/api/attendance/check-in` | Punch-in for today | Authenticated |
| **Attendance** | `POST` | `/api/attendance/check-out` | Punch-out for today | Authenticated |
| **Attendance** | `GET` | `/api/attendance/my-records` | Fetch current user attendance logs | Authenticated |
| **Attendance** | `GET` | `/api/attendance/all` | Fetch organization attendance records | Admin / HR |
| **Leaves** | `POST` | `/api/leaves/apply` | Submit a new leave request | Authenticated |
| **Leaves** | `GET` | `/api/leaves/my-leaves` | Fetch current user leave requests | Authenticated |
| **Leaves** | `GET` | `/api/leaves/admin/all` | Fetch all team leave applications | Admin / HR |
| **Leaves** | `PATCH` | `/api/leaves/admin/:id/status`| Approve/Reject leave with comments | Admin / HR |
| **Payroll** | `GET` | `/api/payroll/my-payroll` | View own salary & payslip data | Authenticated |
| **Payroll** | `GET` | `/api/payroll/admin/all` | View organization payroll records | Admin / HR |
| **Payroll** | `PUT` | `/api/payroll/admin/update` | Update salary structure & deductions | Admin / HR |

---

## 🤝 Collaboration & Architecture

This project followed a modular architecture separating domain responsibilities:
- **Person 1**: Authentication, JWT Middleware & Security
- **Person 2**: Employee Directory, Profile Management & Core Dashboards
- **Person 3**: Attendance Module & Punch In/Out Engine
- **Person 4**: Leave/Time-Off Workflows & Payroll/Salary Management

---

## Images

1. Dashboard:
[![Screenshot-2026-08-22-162547.png](https://i.postimg.cc/T3vBmVrr/Screenshot-2026-08-22-162547.png)](https://postimg.cc/3d9LQDfR)

2. Attendance:
[![Screenshot-2026-08-22-162559.png](https://i.postimg.cc/Bns4s97z/Screenshot-2026-08-22-162559.png)](https://postimg.cc/PP6Bzcjb)

3. Time off:
[![Screenshot-2026-08-22-163137.png](https://i.postimg.cc/hP8R2Z48/Screenshot-2026-08-22-163137.png)](https://postimg.cc/xcdZCRzq)

4. Salary:
[![Screenshot-2026-08-22-163246.png](https://i.postimg.cc/Dfs9zpXB/Screenshot-2026-08-22-163246.png)](https://postimg.cc/NLsJJ4bH)

5.
---

## 📄 License

Developed for **Odoo NMIT Hackathon 2026**. All rights reserved.
