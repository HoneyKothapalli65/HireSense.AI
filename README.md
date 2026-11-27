# HireSense AI – Intelligent Recruitment & Resume Screening System

## About the Project

HireSense AI is a recruitment management application developed to make the resume screening process easier for recruiters.

In a traditional recruitment process, recruiters often spend a lot of time going through resumes and comparing candidates with job requirements. This project aims to reduce that manual effort by using AI to analyze resumes and provide useful insights.

Recruiters can manage job openings, upload candidate resumes, view extracted information and use Google's Gemini AI to understand how well a candidate matches a particular job.

## Technologies Used

- **Frontend:** React.js, CSS and Vite
- **Backend:** Node.js and Express.js
- **Database:** SQLite
- **AI Integration:** Google Gemini API
- **Authentication:** JWT
- **Resume Processing:** PDF parsing and Multer

## What the Application Can Do

- Allows recruiters to register and log in.
- Provides options to add, update and delete job openings.
- Stores company and job-related information.
- Allows recruiters to upload candidate resumes in PDF format.
- Extracts details such as name, email, phone number and skills from resumes.
- Allows candidates to be assigned to specific job openings.
- Uses Gemini AI to analyze resumes based on job requirements.
- Displays matching skills, missing skills and an overall match score.
- Provides AI-generated feedback and recruitment recommendations.
- Allows recruiters to update candidate statuses, such as Under Review, Shortlisted and Rejected.
- Provides search and filtering options to find candidates easily.
- Displays recruitment statistics on the dashboard.

## Project Folder Structure

The project is organized into three main parts:

- **frontend:** Contains the React application and its user interface.
- **backend:** Handles API requests, authentication, resume processing and AI integration.
- **database:** Stores recruiter, job, candidate and analysis information.

## How to Run the Project

### Step 1: Start the Backend

Open a terminal and run:

```bash
cd backend
npm install
node server.js
```

The backend server will run on port 5000.

### Step 2: Configure the Environment

Create a `.env` file inside the backend folder and add your configuration:

```env
PORT=5000
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Use your own API key and secret values. Do not share or upload this file publicly.

### Step 3: Start the Frontend

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

### Step 4: Open the Application

Open the local URL provided by Vite, usually:

http://localhost:5173/

## Project Goal

The main goal of HireSense AI is to make recruitment and resume screening more organized and less time-consuming. By bringing job management, resume processing and AI-based analysis into one application, it helps recruiters review candidate profiles more conveniently and make better-informed decisions.