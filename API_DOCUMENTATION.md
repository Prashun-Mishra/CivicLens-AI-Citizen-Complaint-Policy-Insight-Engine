# CivicLens AI - API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "Citizen" // Optional: Citizen (default), Admin, SuperAdmin
}
```

**Response:**
```json
{
  "_id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "Citizen",
  "token": "jwt_token_here"
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

## Complaints

### Create Complaint (with AI Analysis)
```http
POST /complaints
Authorization: Bearer {token}
Content-Type: multipart/form-data

title: "Pothole on Main Street"
description: "Large dangerous pothole needs urgent repair"
category: "Road"
location: "[longitude, latitude]" // JSON string
address: "123 Main St"
images: [file1, file2] // Optional
audio: file // Optional
```

**AI Processing:**
- Sentiment analysis performed automatically
- Severity determined from keywords + sentiment
- Category suggested if not provided
- Complaint assigned to cluster

**Response:**
```json
{
  "_id": "...",
  "title": "Pothole on Main Street",
  "description": "Large dangerous pothole needs urgent repair",
  "category": "Road",
  "severity": "High", // AI-determined
  "status": "Pending",
  "aiAnalysis": {
    "sentimentScore": 0.25,
    "sentimentLabel": "Negative",
    "clusterId": 3
  },
  "createdAt": "..."
}
```

### Get All Complaints
```http
GET /complaints
Authorization: Bearer {token}
```

### Get My Complaints
```http
GET /complaints/my
Authorization: Bearer {token}
```

## Admin (AI Insights)

### Get Policy Insights for All Categories
```http
GET /admin/insights
Authorization: Bearer {admin_token}
```

**Response:**
```json
[
  {
    "category": "Road",
    "count": 15,
    "policyInsight": "15 road-related complaints detected. Recommend infrastructure audit...",
    "avgSentiment": "0.35"
  },
  {
    "category": "Water",
    "count": 8,
    "policyInsight": "8 water supply issues reported. Suggest pipeline inspection...",
    "avgSentiment": "0.42"
  }
]
```

### Get Insights for Specific Category
```http
GET /admin/insights/:category
Authorization: Bearer {admin_token}
```

**Example:** `GET /admin/insights/Road`

**Response:**
```json
{
  "category": "Road",
  "count": 15,
  "policyInsight": "15 road-related complaints detected...",
  "clusters": {
    "0": 5,
    "1": 7,
    "3": 3
  },
  "averageSentiment": "0.35",
  "severityBreakdown": {
    "Critical": 2,
    "High": 6,
    "Medium": 5,
    "Low": 2
  }
}
```

## AI Features

### Automatic Analysis on Complaint Submission

Every complaint is automatically analyzed using:

1. **Sentiment Analysis** (Sentiment library)
   - Score: 0-1 (0=very negative, 1=very positive)
   - Label: Positive, Neutral, Negative

2. **Severity Detection** (Keyword + Sentiment)
   - Critical: Emergency keywords detected
   - High: Major issue keywords or very negative sentiment
   - Medium: Standard issue keywords
   - Low: Minor issues or positive sentiment

3. **Category Suggestion**
   - Analyzes text for category-specific keywords
   - Suggests: Road, Water, Electricity, Garbage, Other

4. **Clustering**
   - Assigns complaint to cluster (0-9)
   - Based on category + keywords
   - Used for pattern detection

5. **Policy Insights** (OpenAI GPT)
   - Generated in batch by category
   - Requires `OPENAI_API_KEY` in .env
   - Falls back to rule-based if API unavailable

## Environment Variables

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/civiclens
JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=sk-... # Optional, for GPT-powered insights
```

## Error Responses

```json
{
  "message": "Error description"
}
```

**Common Status Codes:**
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 500: Server Error
