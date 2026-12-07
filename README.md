JobNexa – Job Portal & Recruitment Management System

A full-stack MERN application that connects job seekers with companies through a simple and efficient recruitment platform.

🚀 Features

👤 Candidate

- Candidate registration and login
- Manage candidate profile details
- Search and explore job opportunities
- View complete job descriptions
- Apply for jobs with PDF resume upload
- Prevent duplicate job applications
- Track application status

🏢 Company

- Company registration and login
- Manage company profile
- Create and manage job postings
- Edit, close and reopen job postings
- View applicants for posted jobs
- Download candidate resumes
- Update application status

🛡️ Admin

- Admin authentication
- Dashboard with statistics
- Manage registered candidates
- Manage registered companies
- Manage all job postings
- Delete candidates, companies and jobs

🛠️ Tech Stack

Frontend: React.js, Vite, JavaScript, CSS, Axios

Backend: Node.js, Express.js

Database: MongoDB, Mongoose

Authentication: JWT

File Upload: Multer

📁 Project Structure

KLANVISION-JOB-PORTAL/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   └── package.json
├── .gitignore
└── README.md

⚙️ Installation

1. Clone the repository

git clone https://github.com/vennela0701/KLANVISION-JOB-PORTAL.git
cd KLANVISION-JOB-PORTAL

2. Install backend dependencies

cd backend
npm install

Create a ".env" file inside the backend folder and configure:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
ADMIN_NAME=JobNexa Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password

3. Start backend

npm run dev

4. Install frontend dependencies

Open another terminal:

cd frontend
npm install

Create "frontend/.env":

VITE_API_URL=http://localhost:5000/api

5. Start frontend

npm run dev

Open the local URL displayed by Vite, usually:

"http://localhost:5173"

🔐 Security

- Password-based authentication
- JWT-protected API routes
- Role-based access control
- PDF resume upload validation
- Duplicate application prevention
- Environment variables for sensitive configuration

👨‍💻 Developer

Vennela

GitHub: https://github.com/vennela0701

📌 Project

JobNexa – Job Portal & Recruitment Management System

Built using the MERN Stack.