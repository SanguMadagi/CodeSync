# CodeSync – Real-Time Collaborative Coding Platform

CodeSync is a premium, production-style real-time collaborative coding platform built with Spring Boot, React, and MongoDB. It allows developers to create coding rooms, invite others, and write code together in real-time with zero latency.

![Landing Page Preview](https://via.placeholder.com/800x400?text=CodeSync+Premium+UI+Preview)

## 🚀 Features

- **Real-Time Collaboration:** Synchronized code editing using Monaco Editor and WebSockets (STOMP).
- **Presence System:** Live tracking of participants in each room.
- **Premium UI/UX:** Modern dark-themed design inspired by Linear, Vercel, and Replit.
- **Advanced Authentication:** 
  - JWT-based secure authentication.
  - OTP verification via email for registration and password resets.
  - Rate limiting for security.
- **Room Management:** Create, join, and leave rooms with ease.
- **Integrated Chat:** Real-time messaging within coding rooms.
- **Code Auto-Save:** Automatically save your progress to the database.
- **Fully Responsive:** Optimized for both desktop and mobile experiences.

## 🛠️ Tech Stack

### Frontend
- **Framework:** React.js with Vite
- **Styling:** Tailwind CSS (Glassmorphism inspired)
- **Animations:** Framer Motion
- **Editor:** Monaco Editor (@monaco-editor/react)
- **Real-time:** SockJS + STOMP.js
- **Icons:** Lucide React

### Backend
- **Framework:** Spring Boot 3
- **Security:** Spring Security + JWT
- **Real-time:** Spring WebSocket
- **Database:** MongoDB
- **Communication:** Java Mail Sender (OTP)
- **Utilities:** Lombok, Maven

## 📋 Prerequisites

- Java 17 or higher
- Node.js 18 or higher
- MongoDB instance (Local or Atlas)
- SMTP Server (Gmail/Mailtrap) for OTP emails

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/codesync.git
cd codesync
```

### 2. Backend Configuration
Navigate to `backend/src/main/resources/application.yml` and configure your settings:
```yaml
spring:
  data:
    mongodb:
      uri: mongodb://localhost:27017/codesync
  mail:
    username: your-email@gmail.com
    password: your-app-password
```

### 3. Run Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### 4. Frontend Configuration
Navigate to `frontend/src/services/api.ts` to ensure the base URL matches your backend (default is proxied in `vite.config.ts`).

### 5. Run Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🏗️ Architecture

CodeSync follows a clean, layered architecture:

- **Controller Layer:** Handles REST and WebSocket entry points.
- **Service Layer:** Contains business logic, presence tracking, and auth flows.
- **Repository Layer:** Manages MongoDB interactions.
- **Security Layer:** JWT filtering and access control.
- **WebSocket Layer:** Manages real-time message broadcasting.

## 📡 API Documentation (Summary)

### Auth Endpoints
- `POST /api/auth/register` - Start registration (sends OTP)
- `POST /api/auth/verify-otp` - Verify email and create account
- `POST /api/auth/login` - Login and get JWT
- `POST /api/auth/forgot-password` - Request password reset OTP

### Room Endpoints
- `GET /api/rooms` - Get all joined rooms
- `POST /api/rooms` - Create a new room
- `POST /api/rooms/{id}/join` - Join an existing room
- `PUT /api/rooms/{id}/code` - Save current code



---
Built with ❤️ for the developer community.
