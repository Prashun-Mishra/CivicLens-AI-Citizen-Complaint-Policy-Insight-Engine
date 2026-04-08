# CivicLens-AI-Citizen-Complaint-Policy-Insight-Engine

CivicLens AI is a full-stack smart city grievance platform where citizens submit civic complaints and authorities process them with AI-assisted prioritization, analytics, and policy insights.

## Project Overview

This project is built for major-project use cases:
- complaint submission and tracking
- role-based municipal workflow
- admin monitoring and SLA governance
- AI-based analysis for severity and sentiment
- policy recommendation generation

## Core Features

### Citizen Side
- Register/Login using JWT authentication
- File complaints with:
  - title, category, description
  - location and address
  - optional images and optional audio
- Track personal complaint status (`Pending`, `In Progress`, `Resolved`, `Rejected`)
- View AI analysis and final approval information

### Admin Side
- Admin dashboard with:
  - complaint list and status update actions
  - severity and category breakdown
  - sentiment overview
  - SLA breach count
- Department mapping by category:
  - Road -> Public Works Department
  - Water -> Water Supply Department
  - Electricity -> Electricity Board
  - Garbage -> Sanitation Department
  - Other -> General Administration
- Export dashboard report as PDF

### SuperAdmin Side
- Manage users and role updates (`Citizen`, `Admin`, `SuperAdmin`)

## AI Workflow

When a complaint is created, backend AI service performs:
- sentiment analysis (score + label)
- severity detection (keyword + sentiment based)
- category suggestion
- complaint clustering
- urgency support signals

For admin insights:
- category-wise policy insight generation
- OpenAI integration if API key is configured
- automatic rule-based fallback when OpenAI is unavailable

## Approval, Audit, and SLA

Each complaint supports governance fields:
- `assignedDepartment`
- `slaDueAt`
- `approvedBy`
- `approvedAt`
- `approvalNote`
- `statusHistory` (full status-change trail)

Final approval is captured when complaint is marked `Resolved` or `Rejected`.

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT
- Multer
- Sentiment
- OpenAI SDK
- Nodemailer (email hooks)
- Twilio (SMS hooks)

### Frontend
- React (Vite)
- React Router
- Axios
- Tailwind CSS
- Framer Motion
- jsPDF + html2canvas (report export)

## Folder Structure

- `server/` -> API, models, middleware, services
- `client/` -> React app and UI pages
- `API_DOCUMENTATION.md` -> API-level reference
- `walkthrough.md` -> implementation walkthrough notes

## Setup Instructions

### 1) Install Dependencies

From project root:

```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 2) Configure Environment

Create `server/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=optional_openai_key

# Optional Notification Providers
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

### 3) Seed Demo Data (Optional but Recommended)

```bash
cd server
npm run seed:users
npm run seed:complaints
```

### 4) Run Application

From root:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## Main API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Complaints
- `POST /api/complaints`
- `GET /api/complaints`
- `GET /api/complaints/my`
- `GET /api/complaints/:id`
- `PUT /api/complaints/:id/status`
- `DELETE /api/complaints/:id`

### Admin
- `GET /api/admin/stats`
- `GET /api/admin/insights`
- `GET /api/admin/insights/:category`
- `GET /api/admin/users` (SuperAdmin)
- `PUT /api/admin/users/:id/role` (SuperAdmin)

## Roles and Responsibility

- `Citizen`: raise complaints and track progress
- `Admin`: process complaints, update status, resolve/reject cases
- `SuperAdmin`: platform-level governance and user-role control

## Production Notes

- Add HTTPS in deployment
- Restrict CORS to trusted domain
- Configure SMTP/Twilio for live notifications
- Rotate JWT/OpenAI credentials regularly
- Keep `.env` and secrets out of git (already configured via `.gitignore`)

## License

ISC
