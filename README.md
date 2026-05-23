# 🏥 MedDocs — Electronic Records and Document Management System (ERDMS)

![Angular](https://img.shields.io/badge/Angular-17+-DD0031?style=flat-square&logo=angular&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

A web-based Electronic Records and Document Management System designed for hospital and clinic environments. MedDocs provides a centralized, secure, and role-based platform for managing organizational documents and records digitally.

> **Course:** CPE 8 - Software Design | **Campus:** LSPU San Pablo City Campus | **Year:** 2026  
> **Methodology:** SDLC - Waterfall

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [User Roles](#user-roles)
- [Security](#security)
- [Installation & Setup](#installation--setup)
- [Default Admin Account](#default-admin-account)
- [Testing](#testing)

---

## Overview

MedDocs replaces traditional paper-based document handling with a structured digital platform where authorized users can upload, store, retrieve, and manage records systematically. It features real-time access, audit logging, and role-based access control.

---

## Features

### 🔐 Authentication
- Email & password login with JWT session management
- Registration, logout, and password change
- Inactive account blocking

### 📊 Dashboard
- Stats cards: total users, documents, and folders
- System usage statistics *(admin only)*
- Recent activity log (role-filtered)

### 📄 Document Management
- Upload documents with title, description, category, folder, and access level
- Edit metadata, delete, view, and download documents
- Download format: `[Category] Title.ext`
- Search by title/description; filter by folder and category
- Predefined hospital categories: *Patient Records, Medical Certificates, Laboratory Results, Prescriptions, Billing and Payments, Incident Reports, Staff Records, Administrative, Legal Documents, Others*
- Public/Private access control per document

### 📁 Folder Management
- Create, rename, and delete folders
- Visual card grid display; click to view folder contents
- Public/Private access control; private folders hidden from regular users
- Deleting a folder unassigns (does not delete) documents inside

### 👥 User Management *(Admin Only)*
- Create, edit, activate/deactivate, and delete user accounts
- Assign roles: Admin or User

### 🗒️ System Logs *(Admin Only)*
- Complete audit trail of all user activities
- Logged actions include login, logout, upload, download, delete, edit, folder creation, user management, and more
- Sorted by most recent first

### 👤 Profile Management
- View and update profile name
- Change password with old password verification

### 📱 Responsive Design
- Mobile-friendly layout with hamburger menu and sliding sidebar
- Horizontally scrollable tables and adaptive folder grid on small screens

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | Angular 17+ | UI, routing, HTTP communication |
| Backend | Node.js + Express.js | REST API, business logic, authentication |
| Database | MySQL (via XAMPP) | Data storage and relationships |
| File Storage | Local `uploads/` folder | Stores uploaded document files |
| Authentication | JWT (jsonwebtoken) | Secure token-based auth |
| Password Hashing | bcryptjs | Secure password encryption |
| File Upload | multer | Handles multipart form data |
| API Testing | Postman | Testing and verifying endpoints |

---

## Project Structure

```
erdms-backend/
├── server.js              # Main server entry point
├── db.js                  # MySQL database connection
├── package.json           # Node.js dependencies
├── middleware/
│   └── auth.js            # JWT verification middleware
├── routes/
│   ├── auth.js            # Login, register, change password
│   ├── users.js           # User CRUD operations
│   ├── documents.js       # Document CRUD + file upload
│   ├── folders.js         # Folder CRUD + access control
│   └── logs.js            # Activity logs + statistics
└── uploads/               # Uploaded document files

erdms-frontend/src/app/
├── app.routes.ts          # Route definitions
├── app.config.ts          # App configuration
├── components/
│   ├── login/
│   ├── register/
│   ├── dashboard/
│   ├── documents/
│   ├── folders/
│   ├── users/             # Admin only
│   ├── logs/              # Admin only
│   └── profile/
├── services/
│   └── api.ts             # HTTP service for API calls
└── guards/
    ├── auth.guard.ts      # Blocks unauthenticated users
    └── admin.guard.ts     # Blocks non-admin users
```

---

## Database Schema

Database name: `erdms_db`

### `users`
| Column | Type | Description |
|---|---|---|
| id | INT PK | Unique user identifier |
| name | VARCHAR(100) | Full name |
| email | VARCHAR(100) UNIQUE | Email address |
| password | VARCHAR(255) | Bcrypt hashed password |
| role | ENUM('admin','user') | User role |
| status | ENUM('active','inactive') | Account status |
| created_at | TIMESTAMP | Account creation date |

### `folders`
| Column | Type | Description |
|---|---|---|
| id | INT PK | Unique folder identifier |
| name | VARCHAR(100) | Folder name |
| created_by | INT FK → users.id | Creator |
| access | ENUM('public','private') | Visibility |
| created_at | TIMESTAMP | Creation date |

### `documents`
| Column | Type | Description |
|---|---|---|
| id | INT PK | Unique document identifier |
| title | VARCHAR(200) | Document title |
| description | TEXT | Optional description |
| filename | VARCHAR(255) | Stored filename |
| filepath | VARCHAR(255) | Path in `uploads/` |
| category | VARCHAR(100) | Document category |
| folder_id | INT FK → folders.id | Assigned folder |
| uploaded_by | INT FK → users.id | Uploader |
| access | ENUM('public','private') | Visibility |
| created_at | TIMESTAMP | Upload date |

### `logs`
| Column | Type | Description |
|---|---|---|
| id | INT PK | Unique log identifier |
| user_id | INT FK → users.id | User who acted |
| action | VARCHAR(255) | Action description |
| created_at | TIMESTAMP | Action timestamp |

---

## API Endpoints

All endpoints (except login and register) require:
```
Authorization: Bearer <token>
```

### Authentication — `/api/auth`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Login | No |
| POST | `/api/auth/register` | Register | No |
| PUT | `/api/auth/change-password/:id` | Change password | Yes |

### Users — `/api/users`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/users` | Get all users | Admin |
| PUT | `/api/users/:id` | Update user | Admin |
| DELETE | `/api/users/:id` | Delete user | Admin |

### Documents — `/api/documents`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/documents/upload` | Upload document | Yes |
| GET | `/api/documents` | Get all documents | Admin |
| GET | `/api/documents/public` | Get public documents | Yes |
| PUT | `/api/documents/:id` | Update metadata | Yes |
| DELETE | `/api/documents/:id` | Delete document | Yes |

### Folders — `/api/folders`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/folders` | Create folder | Yes |
| GET | `/api/folders` | Get all folders | Admin |
| GET | `/api/folders/public` | Get public folders | Yes |
| PUT | `/api/folders/:id` | Update folder | Yes |
| DELETE | `/api/folders/:id` | Delete folder | Yes |

### Logs — `/api/logs`
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/logs` | Record log entry | Yes |
| GET | `/api/logs` | Get all logs | Admin |
| GET | `/api/logs/stats` | Get system stats | Yes |
| GET | `/api/logs/user/:id` | Get user logs | Yes |

---

## User Roles

### Admin
Full access to all modules: user management, folder and document management (including private items), system logs, dashboard statistics, and profile.

### User
- View and download **public** documents and folders
- Search and filter documents
- View own recent activities on dashboard
- Manage own profile and password
- **Cannot** upload, delete, create folders, or access logs/user management

---

## Security

- **JWT Authentication** — Token signed with a secret key; expires in 1 day; stored in `localStorage`
- **Password Hashing** — bcryptjs with salt factor 10; plain text passwords never stored
- **Route Guards** — `authGuard` blocks unauthenticated users; `adminGuard` restricts admin-only pages
- **Backend Middleware** — `verifyToken` validates JWT on all protected routes
- **Input Validation** — All routes validate required fields; email format checked; minimum password length of 6 characters; inactive accounts blocked on login
- **Access Control** — Public/Private visibility enforced independently on both folders and documents

---

## Installation & Setup

### Prerequisites

| Software | Version |
|---|---|
| Node.js | LTS (v20+) |
| Angular CLI | Latest (`npm install -g @angular/cli`) |
| XAMPP | Latest |
| VS Code | Latest |
| Git | Latest |
| Postman | Latest *(optional, for API testing)* |

---

### 1. Database Setup

Open phpMyAdmin at `http://localhost/phpmyadmin` and run:

```sql
CREATE DATABASE erdms_db;
USE erdms_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','user') DEFAULT 'user',
  status ENUM('active','inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE folders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_by INT,
  access ENUM('public','private') DEFAULT 'public',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  filename VARCHAR(255) NOT NULL,
  filepath VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  folder_id INT,
  uploaded_by INT,
  access ENUM('public','private') DEFAULT 'public',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (folder_id) REFERENCES folders(id),
  FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

CREATE TABLE logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  action VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

### 2. Backend Setup

```bash
cd erdms-backend
npm install
node server.js
```

Expected output:
```
Server running on port 3000
MySQL Connected
```

---

### 3. Frontend Setup

```bash
cd erdms-frontend
npm install
ng serve
```

Open your browser at: [http://localhost:4200](http://localhost:4200)

---

## Default Admin Account

| Field | Value |
|---|---|
| Email | `admin@erdms.com` |
| Password | `admin123` |
| Role | Admin |

> ⚠️ Change the default admin password immediately after first login.

---

## Testing

API endpoints were tested using Postman. Key test cases include:

| Test Case | Method | Expected Result |
|---|---|---|
| Login with valid credentials | POST `/api/auth/login` | Returns JWT token and user info |
| Login with invalid credentials | POST `/api/auth/login` | 401 Unauthorized |
| Login with inactive account | POST `/api/auth/login` | 403 Forbidden |
| Access API without token | GET `/api/users` | 401 Access Denied |
| Register with duplicate email | POST `/api/auth/register` | 400 Email exists |
| Upload document without title | POST `/api/documents/upload` | 400 Validation error |
| Delete folder with documents | DELETE `/api/folders/:id` | Documents unassigned, folder deleted |
| Get public documents | GET `/api/documents/public` | Returns only public documents |

Frontend tests verified: admin login, inactive user blocking, route guard redirects, folder creation and privacy, document search, download format, and password change validation.

---

*— End of Documentation —*
