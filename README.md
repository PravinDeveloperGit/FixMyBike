# FixMyBike 🚴‍♂️

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

FixMyBike is a premium, full-stack, real-time bicycle service booking and mechanic dispatch platform. It connects bicycle owners with professional mechanics in real time, featuring interactive maps, live location tracking, direct chat, and role-based dashboards.

---

## 🚀 Live Demo

[![Live Website](https://img.shields.io/badge/Live_Website-Visit_Now-brightgreen?style=for-the-badge&logo=vercel)](YOUR_FRONTEND_URL_HERE)

---

## ✨ Features

- **Real-Time Booking**: Customers can book bicycle maintenance slots and select specific service packages.
- **Live Location Tracking**: Real-time mechanic tracking on dynamic maps powered by Socket.io.
- **Interactive Chat**: Integrated messaging between customers and assigned mechanics.
- **Custom Notifications**: Real-time event notifications and toast alerts for service updates.
- **Role-Based Portals**: Custom dashboards for:
  - **Customers**: Manage bikes, book repairs, track active orders, and chat.
  - **Mechanics**: Manage active service tasks, transmit coordinates, and update repair stages.
  - **Admins**: Monitor analytics, view site-wide bookings, and manage services.
- **Secure Authentication**: JWT-based security with HTTP cookies, customized roles, and middleware route guards.
- **Cloud Integrations**: Dynamic service picture uploads handled by Cloudinary and Multer.

---

## 📂 Project Structure

```text
FixMyBike/
├── client/                     # Frontend (React + Vite + Redux Toolkit)
│   ├── public/                 # Static public assets
│   ├── src/
│   │   ├── app/                # Router, Redux store, and socket configurations
│   │   ├── assets/             # Global media files (images, icons, lotties)
│   │   ├── components/         # Shared layouts, UI blocks, and map widgets
│   │   ├── features/           # Feature modules (Auth, Booking, Admin, Tracking)
│   │   ├── layouts/            # Custom templates (Main, Dashboard, Admin)
│   │   ├── pages/              # General static pages
│   │   ├── services/           # Axios client & socket connection handlers
│   │   └── styles/             # Global stylesheet & Tailwind configurations
│   ├── .env                    # Client environment settings (ignored)
│   ├── package.json            # Client dependencies and scripts
│   └── vite.config.js          # Vite config
│
└── server/                     # Backend (Node.js + Express + Mongoose)
    ├── src/
    │   ├── config/             # DB connection, Cloudinary, and Socket handlers
    │   ├── controllers/        # Route controllers
    │   ├── middlewares/        # Authentication, uploads, validations, & errors
    │   ├── models/             # Database Schemas (User, Booking, ServiceUpdate)
    │   ├── routes/             # RESTful API route maps
    │   └── services/           # Business logic layer
    ├── .env                    # Server environment settings (ignored)
    ├── server.js               # Entry point
    └── package.json            # Server dependencies and scripts
```

---

## 🛠️ Installation & Local Setup

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v16+ recommended) and a running instance of MongoDB (or MongoDB Atlas account).

### 1. Clone the Project
```bash
git clone https://github.com/PravinDeveloperGit/FixMyBike.git
cd FixMyBike
```

### 2. Configure the Backend Server
Go to the server folder, install the packages, and fill out the environment variables:
```bash
cd server
npm install
```
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
MONGO_PASS=your_mongodb_password
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
CLIENT_URL=http://localhost:5173
```
Launch the backend developer server:
```bash
npm run dev
```

### 3. Configure the Frontend Client
Open a new terminal window, navigate to the client folder, install packages, and create `.env`:
```bash
cd client
npm install
```
Create a `.env` file in the `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
Launch the frontend developer server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ⚙️ Environment Variables Reference

| Variable Name | Description | Placement | Required In |
|---|---|---|---|
| `PORT` | Local server port (Default: 5000) | Server `.env` | Local Development |
| `MONGO_URI` | MongoDB Connection URL | Server `.env` | Local & Render |
| `JWT_SECRET` | Secret key to sign JWT tokens | Server `.env` | Local & Render |
| `CLIENT_URL` | Frontend client origin URL (CORS verification) | Server `.env` | Local & Render |
| `CLOUDINARY_*` | Cloudinary Storage credentials | Server `.env` | Local & Render |
| `VITE_API_URL` | Base API address for server routing | Client `.env` | Local & Vercel |
| `VITE_SOCKET_URL` | Socket connection endpoint for server socket | Client `.env` | Local & Vercel |

---

## 📈 Git Workflow & CI/CD Deployment

We use a modern Git Workflow that triggers automatic rebuilds on the hosting platforms.

### 1. Initial Setup
```bash
# Initialize Git
git init

# Track all project files
git add .

# Save the checkpoint commit
git commit -m "feat: initial commit of fullstack application"

# Establish your remote repository
git remote add origin https://github.com/PravinDeveloperGit/FixMyBike.git

# Set your branch name to main and push
git branch -M main
git push -u origin main
```

### 2. Routine Updates
For regular development updates, run:
```bash
git add .
git commit -m "Describe the feature or fix"
git push origin main
```
*When you push updates to the `main` branch, both **Vercel** and **Render** hook into GitHub webhooks to rebuild and update the live site.*

### 3. Branching for New Features (Best Practice)
When building a new component or major update:
```bash
# Spin up and switch to a new branch
git checkout -b feature/chat-improvements

# Make code edits, then add & commit
git add .
git commit -m "feat: add bubble design to chat UI"

# Push the branch to remote
git push origin feature/chat-improvements

# Merge branch into main on GitHub via Pull Request (PR)
```

### 4. Viewing Repository Status
To check untracked modifications:
```bash
git status
```

### 5. Rolling Back Changes
If you introduce a critical bug, rollback the live branch instantly:
```bash
# Undo the last commit and reset files to pre-commit state
git reset --soft HEAD~1

# Or completely roll back the local project to a working commit hash
git reset --hard <working-commit-hash>
git push origin main --force
```

---

## 📄 License
This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
# FixMyBike
