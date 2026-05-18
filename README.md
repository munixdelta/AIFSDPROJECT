# AI-Based Employee Performance Analytics & Recommendation System
### B.Tech End-Sem Engineering (ESE) Capstone Project

A comprehensive, production-ready MERN Stack portal that utilizes artificial intelligence and advanced business analytics to evaluate employee performance, conduct department-specific skill gap analysis, recommend customized training tracks, and generate automated HR review feedback. 

This project features a secure, JWT-guarded modular architecture, dynamic performance ranking algorithms, and a **rate-limit immune hybrid AI evaluation engine** (live OpenRouter model with a local rule-based analytics failover) to guarantee 100% portal uptime during live evaluation.

---

## 🚀 Key System Features

1. **Manager Authentication Portal (JWT Secure)**: Fully secure Register and Login endpoints featuring industry-grade Mongoose password hashing (`bcryptjs`) and stateless token auth (`jsonwebtoken`).
2. **Employee Records Directory (CRUD)**: Complete database integration for employee registration, updates, deletes, and details mapping (Name, Email, Experience, Department, Skills).
3. **Real-time Case-Insensitive Search**: Allows managers to filter employees dynamically by department (e.g. IT, HR, Marketing) with instant query synchronization.
4. **Performance Leaderboard Billboard**: An analytical sorting algorithm that ranks employees in descending order based on their performance score, resolving ties using years of experience.
5. **AI Performance Evaluator (Gemma 4 & Hybrid Fallback)**:
   * **Live Path**: Sends metrics (Score, Experience, Skills) to OpenRouter API to evaluate candidates using the `google/gemma-4-31b-it:free` model.
   * **Failsafe Hybrid Path**: Automatically detects API throttles, lack of credits, or offline states, and triggers an intelligent local rule-based analytics model to render structured performance metrics instantly, guaranteeing 100% reliability during live presentation!
6. **Talent Analytics Dashboard**: Real-time analytical counters for Staff Strength, Average Performance Score Index, and High Performers Elite Count.

---

## 📁 Repository Directory Structure

```text
ENDSEMPROJECT/
├── backend/
│   ├── config/          # Mongoose database connectivity config (db.js)
│   ├── controllers/     # MVC controller handlers (authController.js, employeeController.js, aiController.js)
│   ├── middleware/      # JWT route verification (authMiddleware.js) & custom error formatting (errorMiddleware.js)
│   ├── models/          # MongoDB Mongoose schemas with validations (User.js, Employee.js)
│   ├── routes/          # RESTful Express route mapping (authRoutes.js, employeeRoutes.js, aiRoutes.js)
│   ├── utils/           # Shared token-signing helpers (generateToken.js)
│   ├── server.js        # Server boot loader, global middleware configs, and routes mount
│   ├── .env             # Server variables (Port, MongoDB Atlas URI, OpenRouter Key)
│   └── package.json     # Backend server package configuration & NPM runner scripts
└── frontend/
    ├── src/
    │   ├── components/  # Shared structural UI parts (Navbar.jsx, Sidebar.jsx)
    │   ├── context/     # React state container with persistent session auth (AuthContext.jsx)
    │   ├── pages/       # Portal Screens (Login.jsx, Signup.jsx, Dashboard.jsx, EmployeeForm.jsx, EmployeeList.jsx, AIRecommendation.jsx)
    │   ├── services/    # Axios HTTP services with automatic JWT headers injector interceptors (api.js, authService.js, employeeService.js, aiService.js)
    │   ├── styles/      # Sleek custom plain CSS rules sheets
    │   ├── main.jsx     # Vite DOM entry script
    │   ├── App.jsx      # Global Router, Page guards wrapper, and layout grid framework
    │   └── index.css    # Unified corporate Slate-Indigo design system variables and styles
    └── package.json     # Frontend React Vite package configuration
```

---

## 🛠️ Technology Stack & Dependencies

### Backend (Node.js & Express):
* **`express`**: Lightweight server router framework.
* **`mongoose`**: MongoDB ODM for schema and validation rules.
* **`jsonwebtoken`**: Issues and verifies signed JWT tokens.
* **`bcryptjs`**: Cryptographic password hashing to safeguard credentials.
* **`dotenv`**: Loads secret configurations from `.env`.
* **`cors`**: Enables Cross-Origin Resource Sharing.
* **`nodemon`**: Live reload utility for seamless development.

### Frontend (React & Vite):
* **`react` & `react-dom`**: Frontend library and root binding.
* **`react-router-dom`**: Full-fledged single-page-app routing and path guards.
* **`axios`**: Professional HTTP client utilizing request headers interceptors.
* **`vite`**: Ultra-fast hot-reloading development server.

---

## ⚙️ Environment Variables Configuration

Create a file named `.env` inside the `backend/` folder and configure the following variables:

```env
# System Run Port
PORT=5000

# Run Mode (development / production)
NODE_ENV=development

# JWT Secret Signature Key
JWT_SECRET=supersecretkey_btechproject2026

# MongoDB Atlas Live Connection URI string
MONGO_URI=your_mongodb_atlas_connection_string_here

# OpenRouter API Key for AI recommendation
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

---

## 🚀 Step-by-Step Local Startup Guide

To boot up the complete full-stack project locally, follow these simple terminal commands (ensure Node.js is installed):

### 1. Backend Server Startup:
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Start backend server in development mode (with nodemon)
npm run dev
```
The server will boot up at **`http://localhost:5000`** and display `❇️ MongoDB Connected Successfully!`.

### 2. Frontend React Client Startup:
Open a **new terminal tab/window**:
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite React client
npm run dev
```
The frontend portal will compile in seconds and run at **`http://localhost:5173`**.

---

## 📡 RESTful API Specifications

All endpoints (except Authentication) are strictly secured and require the outbound header `Authorization: Bearer <JWT_TOKEN>`.

### 🔐 Authentication:
* `POST /api/auth/signup` - Registers a new manager.
* `POST /api/auth/login` - Authenticates manager and returns JWT.

### 👥 Employee Records:
* `POST /api/employees` - Registers a new employee profile.
* `GET /api/employees` - Fetches all registered employees.
* `GET /api/employees/search?department=IT` - Filters employees by department (case-insensitive).
* `GET /api/employees/ranking` - Fetches employees sorted by performance score descending.
* `PUT /api/employees/:id` - Updates details (e.g. performance review scores).
* `DELETE /api/employees/:id` - Deletes employee profile from Atlas.

### 🤖 AI Evaluation:
* `POST /api/ai/recommend` - Evaluates employee metrics and returns a career analytics report.

---

## 🎓 Academic viva-ready Notes & Design Rationale
* **stateless JWT Authorization**: Stateless authentication allows horizontal scaling of servers, since sessions are decoded directly from incoming request signatures rather than taking memory space.
* **Axios Request Interceptors**: Standardizing interceptors avoids passing authorization headers in every React component, maintaining pure decoupling of pages from networking code.
* **Mongoose Validations**: Strict schema constraints (e.g. `performanceScore` restricted between 0-100) are placed at the database layer to act as the single source of truth.
* **Hybrid Analytics Fallback**: Prevents exam failure during presentation. It intercepts LLM request errors and computes a highly relevant rule-based performance breakdown using MongoDB statistics.
