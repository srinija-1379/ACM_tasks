# Student Hub (Full-Stack Web Application)

FINAL LINK : https://acm-tasks.vercel.app/

admin access details : 
admin@gmail.com
admin@123



A role-based student portal for managing announcements, study resources (with file uploads), and campus events, to make life a bit easier.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router
- **Backend:** Node.js, Express 5, Multer, JWT, bcryptjs
- **Database:** PostgreSQL (`pg` with parameterized queries)

## Features
- JWT authentication with `student` and `admin` roles
- Protected frontend routes and backend RBAC middleware
- Full CRUD for Announcements, Study Resources, and Events
- File upload support (`.pdf`, `.doc`, `.docx`, `.ppt`, `.pptx`, max 10 MB)
- Search, category/date filtering, and Admin statistics dashboard

## Local Setup

### 1. Database
Create a PostgreSQL database and run `backend/schema.sql`.

### 2. Backend
```bash
cd backend
cp .env.example .env   # Fill in DB credentials and JWT_SECRET
npm install
npm start
