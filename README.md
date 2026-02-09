# Event Ticketing System — Full-Stack Application

This project is a production-ready Full-Stack web application developed as a final project.
It provides an event management and ticket purchasing system with authentication,
role-based access control, and a deployed backend.

Live URL:
https://back-final-4sgg.onrender.com

---

## Project Overview

The application allows users to browse events and purchase tickets, while administrators can
create, update, and delete events. Authentication is implemented using JSON Web Tokens (JWT),
and authorization is enforced via Role-Based Access Control (RBAC).

The frontend is served as static files from the Express backend, allowing the entire application
to be deployed as a single service.

---

## Features

### Authentication and Authorization
- User registration and login
- JWT-based authentication
- Role-Based Access Control (User and Admin)

### Events
- Public event listing
- Fixed ticket price per event
- Admin-only creation, update, and deletion of events

### Tickets
- Users can purchase tickets for events
- Users can view their own tickets
- Admins can view all tickets

### Security
- Password hashing
- JWT sent via Authorization header
- Secrets managed through environment variables

---

## Tech Stack

Backend:
- Node.js
- Express.js
- MongoDB with Mongoose
- JSON Web Token (JWT)

Frontend:
- HTML
- CSS (Bootstrap)
- Vanilla JavaScript (Fetch API)

Deployment:
- Render (Node.js Web Service)
- MongoDB Atlas

---

## Project Structure

back_final/
├── controllers/
├── models/
├── routes/
├── middleware/
├── public/
├── server.js
├── package.json
├── package-lock.json
├── .env.example
└── README.md

---

## Role-Based Access Control (RBAC)

Role | Permissions
User | View events, purchase tickets, view own tickets
Admin | Create, update, delete events, view all tickets

Authorization is enforced on the backend using middleware.

---

## API Endpoints

Authentication
- POST /auth/register
- POST /auth/login

Events
- GET /events
- POST /events
- PUT /events/:id
- DELETE /events/:id

Tickets
- POST /tickets
- GET /tickets/me
- GET /tickets

---

## Environment Variables

PORT=3000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

---

## Running Locally

npm install
npm start

Open http://localhost:3000

---

## Deployment Notes

- Single Render Web Service
- Express serves static frontend
- Secrets via Render Environment Variables
- MongoDB Atlas database
