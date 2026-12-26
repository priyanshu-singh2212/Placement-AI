### AI Recruitment & Placement Platform

An AI-powered recruitment and placement management system connecting students, recruiters, and administrators through intelligent job matching, resume analysis, and interview preparation.

## About the Project

**Placement.AI** is a MERN-stack web application designed to simplify the recruitment and placement process.

The platform provides separate dashboards and features for Students, Recruiters, Admins, and Super Admins. It combines recruitment management tools with AI-powered features to help students prepare for jobs and help recruiters manage hiring activities.

## Key Features

### 1. Student Module

- Student registration and login.
- Student profile creation and management.
- Add personal details, education, skills, experience, projects, and certifications.
- Upload and manage PDF resumes.
- Browse available job opportunities.
- Search and filter jobs by title, description, location, employment type, and skills.
- View complete job descriptions and requirements.
- Apply for jobs with a cover letter and resume when required.
- Track application status.
- View application statistics.
- Receive AI-assisted job recommendations.

### 2. Recruiter Module

- Recruiter registration and login.
- Recruiter accounts require administrator approval.
- Create and manage company profiles.
- Create, update, and delete job postings.
- Specify job details, including:
  - Job title and description
  - Location
  - Employment type
  - Salary range
  - Required skills
  - Experience requirements
  - Education requirements
  - Application deadline
  - Resume requirements
- View applicants for posted jobs.
- Access applicant information and resumes.
- Manage recruitment activities through the recruiter dashboard.

### 3. Admin Module

- Admin authentication and dashboard.
- Manage student and recruiter accounts.
- Review recruiter registration requests.
- Approve or reject recruiter accounts.
- View and manage platform users.
- Block and unblock user accounts.
- Manage recruitment-related activities.
- Support platform administration and account management.

### 4. Super Admin Module

- Dedicated Super Admin account.
- Highest-level administrative access.
- Manage platform administration and user access.
- Manage administrative privileges.
- Oversee recruiter approval and account management.
- Maintain control over platform administration.

The system is designed to restrict Super Admin privileges to a single designated account.

## AI-Powered Features

### 1. AI Job Recommendations

- Analyzes student profile information.
- Matches student skills with job requirements.
- Considers experience, education, and location.
- Generates job matching scores.
- Uses Gemini to provide explanations for recommendations.
- Excludes jobs for which the student has already applied.

### 2. AI Resume Analysis

- Analyzes uploaded resumes using Google Gemini.
- Generates an ATS-style resume score.
- Provides an AI-generated resume summary.
- Identifies technical and soft skills.
- Highlights strengths and weaknesses.
- Identifies missing information.
- Suggests improvements to make resumes more effective.

### 3. AI Interview Questions

- Generates interview questions using Google Gemini.
- Supports multiple question categories:
  - Technical
  - Behavioral
  - Project-based
  - Experience-based
  - Situational
- Helps students prepare for recruitment interviews.

### 4. AI Mock Interview

- Provides an AI-assisted mock interview experience.
- Generates interview questions.
- Allows students to submit answers.
- Evaluates submitted answers.
- Provides feedback on responses.
- Highlights strengths and areas for improvement.
- Generates an overall performance score.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- Axios
- React Router

### Backend
- Node.js
- Express.js
- JavaScript
- REST API

### Database
- MongoDB Atlas
- Mongoose

### Authentication & Security
- JSON Web Token (JWT)
- bcryptjs
- Role-Based Access Control
- Protected Routes
- Authentication Middleware

### AI & Document Processing
- Google Gemini API
- `@google/genai`
- Multer
- PDF Parsing

### Deployment & Version Control
- Git
- GitHub
- Render
- Vercel

## Project Architecture

The project follows a MERN-stack architecture:

- **Frontend:** React application for user interfaces and dashboards.
- **Backend:** Express.js REST API for application logic and authentication.
- **Database:** MongoDB for storing user, job, application, and related information.
- **AI Services:** Google Gemini integration for resume analysis and interview-related features.

## Project Folder Structure

```text
Ai Recruitment and Placement Platform/
│
├── Backend/
│   ├── config/
│   │   └── Database and environment configuration
│   │
│   ├── controllers/
│   │   └── Route controllers and business logic
│   │
│   ├── middleware/
│   │   └── Authentication, authorization and custom middleware
│   │
│   ├── models/
│   │   └── Mongoose database schemas
│   │
│   ├── routes/
│   │   └── Express API routes
│   │
│   ├── services/
│   │   └── External services, AI and PDF processing logic
│   │
│   ├── uploads/
│   │   └── Uploaded resumes and documents
│   │
│   ├── utils/
│   │   └── Helper functions and utilities
│   │
│   ├── createSuperAdmin.js
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── testPdfExtraction.js
│
├── Frontend/
│   ├── public/
│   │   └── favicon.svg
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── README.md
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
│
└── .gitignore
```

## Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account
- Google Gemini API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/priyanshu-singh2212/Placement-AI.git
```

Navigate to the project directory:

```bash
cd "Ai Recruitment and Placement Platform"
```

### 2. Backend Setup

Open the backend directory:

```bash
cd Backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `Backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

SUPER_ADMIN_NAME=Your Super Admin Name
SUPER_ADMIN_EMAIL=your_admin_email
SUPER_ADMIN_PASSWORD=your_secure_password

GEMINI_API_KEY=your_gemini_api_key
```

Start the backend development server:

```bash
npm run dev
```

For production:

```bash
npm start
```

Backend runs locally at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `Frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `JWT_EXPIRES_IN` | JWT expiration duration |
| `SUPER_ADMIN_NAME` | Initial Super Admin name |
| `SUPER_ADMIN_EMAIL` | Initial Super Admin email |
| `SUPER_ADMIN_PASSWORD` | Initial Super Admin password |
| `GEMINI_API_KEY` | Google Gemini API key |
| `VITE_API_URL` | Backend API URL used by frontend |

**Important:** Never upload `.env` files, API keys, database credentials, or passwords to GitHub.

## Deployment

### Backend Deployment – Render

1. Push the project to GitHub.
2. Open [Render](https://render.com/).
3. Create a new Web Service.
4. Connect the GitHub repository.
5. Set the Root Directory to `Backend`.
6. Set the Build Command:

```bash
npm install
```

7. Set the Start Command:

```bash
npm start
```

8. Add the required backend environment variables.
9. Deploy the service.

### Frontend Deployment – Vercel

1. Open [Vercel](https://vercel.com/).
2. Import the GitHub repository.
3. Set the Root Directory to `Frontend`.
4. Select Vite as the framework.
5. Set the Build Command:

```bash
npm run build
```

6. Set the Output Directory:

```text
dist
```

7. Add the frontend environment variable:

```env
VITE_API_URL=https://your-render-backend-url
```

8. Deploy the frontend.

Make sure the backend CORS configuration allows the deployed frontend domain.

## Security Considerations

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected routes restrict unauthorized access.
- Role-based authorization separates Student, Recruiter, Admin, and Super Admin permissions.
- Recruiter accounts require approval.
- Resume download access is restricted to authorized recruiters.
- Uploaded files should be validated before processing.
- Environment variables are used to protect sensitive configuration.

## Future Enhancements

- Real-time notifications.
- Email notifications for application updates.
- Advanced candidate filtering.
- More detailed recruiter analytics.
- Improved AI-based candidate matching.
- Cloud-based resume storage.
- Enhanced interview evaluation.
- Additional reporting and placement analytics.

## Author

**Priyanshu Singh**

## Repository

GitHub: https://github.com/priyanshu-singh2212/Placement-AI

**Placement.AI – Making Recruitment Smarter with Artificial Intelligence**
