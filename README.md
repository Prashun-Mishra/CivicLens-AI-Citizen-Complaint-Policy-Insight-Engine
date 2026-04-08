# CivicLens AI – Citizen Complaint → Policy Insight Engine

A production-ready MERN stack application that transforms citizen complaints into actionable policy insights using AI, analytics, and geospatial intelligence.

## 🚀 Features

- **Citizen Portal**: Submit complaints (text/image/audio), track status
- **Admin Dashboard**: Analytics, heatmaps, AI-generated insights
- **AI Pipeline**: Complaint clustering, sentiment analysis, policy recommendations
- **Authentication**: JWT-based with role-based access (Citizen/Admin/SuperAdmin)
- **File Upload**: Support for images and audio descriptions
- **Responsive UI**: Modern design with Tailwind CSS + ShadCN UI

## 📦 Tech Stack

### Backend
- Node.js + Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Multer (File uploads)

### Frontend
- React.js (Vite)
- Tailwind CSS
- ShadCN UI Components
- React Router
- Axios

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)

### Installation

1. **Clone and Install Dependencies**
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

2. **Environment Variables**
   Create `server/.env`:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/civiclens
   JWT_SECRET=your_secret_key_here
   ```

3. **Run the Application**
   ```bash
   # From root directory
   npm run dev
   ```
   - Backend: http://localhost:5000
   - Frontend: http://localhost:5173

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Complaints
- `POST /api/complaints` - Create complaint (Protected)
- `GET /api/complaints` - Get all complaints (Protected)
- `GET /api/complaints/my` - Get user's complaints (Protected)

## 👥 User Roles

1. **Citizen**: Submit and track complaints
2. **Admin**: View analytics, heatmaps, manage complaints
3. **SuperAdmin**: Platform administration

## 🎨 Default Login Credentials

Register via `/register` or create an admin user manually in MongoDB.

## 📄 License

ISC

## 🙏 Acknowledgments

Built with modern web technologies for smart city governance.
# CivicLens-AI-Citizen-Complaint-Policy-Insight-Engine
