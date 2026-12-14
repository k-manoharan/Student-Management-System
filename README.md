# AcademicEnroll — Student Management System

## 1. Project Overview
AcademicEnroll is a full-stack Student Management System built with React (Vite), Node.js, Express.js, and MySQL. It is designed to satisfy three internship deliverables:
1. React.js Student Registration and Management Application.
2. Node.js, Express.js, and MySQL Student Management REST API.
3. Full Stack Student Management System integrating frontend, backend, and database.

## 2. Key Features
- **Bento Dashboard**: Displays total students, active departments, recent registrations, and Recharts visualizations for department and gender distribution.
- **Student Management**: Search by name, email, or student ID; filter by department and gender; sort records; paginate results; view, edit, and delete with confirmation dialogs.
- **Student Registration & Editing**: Validated forms using React Hook Form with duplicate email prevention and toast notifications.
- **Automatic Student ID Generation**: Generates unique, readable IDs (e.g., `MRLS20260001`) transactionally on the backend.

## 3. Technology Stack
- **Frontend**: React.js, Vite, JavaScript (JSX), React Router DOM, Axios, Lucide React, React Hook Form, React Hot Toast, Recharts.
- **Backend**: Node.js, Express.js, MySQL, `mysql2`, `dotenv`, `cors`, `express-validator`.
- **Tools**: Git, npm, Postman.

## 4. Folder Structure
```text
Student Management System/
├── frontend/          # React + Vite application
├── backend/           # Node.js + Express + MySQL REST API
├── database/          # SQL schema, migrations, seeds
├── documentation/     # Postman collection, screenshots, setup docs
└── README.md
```

## 5. Prerequisites
- Node.js (v18+ recommended) and npm
- MySQL Server (v8.0+ recommended)
- Postman (for API testing)

## 6. MySQL Database Setup
Run the schema script in your MySQL client or CLI:
```bash
mysql -u root -p < database/schema/01_create_students_table.sql
```
This creates the `AcademicEnroll_db` database and the `students` table.

## 7. Environment Variable Configuration
1. **Backend** (`backend/.env` — see `backend/.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=AcademicEnroll_db
   ```
2. **Frontend** (`frontend/.env` — see `frontend/.env.example`):
   ```env
   VITE_API_BASE_URL=/api
   ```

## 8. Installation Instructions
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## 9. Frontend Startup Command
```bash
cd frontend
npm run dev
```
The Vite dev server runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

## 10. Backend Startup Command
```bash
cd backend
npm run dev
```
The Express API runs at `http://localhost:5000`.

## 11. API Endpoint Documentation
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API and MySQL connection status |
| `GET` | `/api/students` | List students (supports `search`, `department`, `gender`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/api/students/search?q=` | Search students by name, email, or `student_id` |
| `GET` | `/api/students/:id` | Get a single student by ID |
| `POST` | `/api/students` | Register a new student |
| `PUT` | `/api/students/:id` | Update an existing student |
| `DELETE` | `/api/students/:id` | Delete a student |

## 12. Postman Testing Instructions
1. Open Postman and import `documentation/api/AcademicEnroll_Student_Management_API.postman_collection.json`.
2. Ensure the backend server and MySQL are running.
3. Run the requests in order: **Health Check** → **Register Student (Success - 201)** → **Get All Students** → **Search Students** → **Get Student By ID** → **Update Student** → **Delete Student**.
4. Test **Validation Error (400)** and **Duplicate Email (409)** cases.

## 13. Screenshots
Place application screenshots in `documentation/screenshots/` after running the application locally.

## 14. Deployment Instructions
1. Build the frontend: `cd frontend && npm run build` (outputs to `frontend/dist/`).
2. Deploy `frontend/dist/` to a static host (Vercel, Netlify, or Nginx) and configure `VITE_API_BASE_URL` to point to your production API.
3. Deploy `backend/` to a Node.js host (Render, Railway, or VPS) with production MySQL credentials configured via environment variables.
