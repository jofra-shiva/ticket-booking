# SupportHub - MERN Ticket Management System

A premium Support Ticket / Complaint Management System built with the MERN stack, featuring real-time updates and role-based access control.

## Features

- **Authentication**: JWT-based login and registration with role-based authorization (User, Admin).
- **Ticket Management**: Create, view, track, and update support tickets.
- **Real-time Chat**: Socket.io powered chat-style replies on tickets.
- **Admin Dashboard**: System analytics and global ticket management.
- **Premium UI**: Modern design using Tailwind CSS, Framer Motion, and Lucide icons.
- **Responsive**: Fully functional on mobile and desktop devices.

## Tech Stack

- **Frontend**: React.js (Vite), Tailwind CSS, Framer Motion, Lucide React, Socket.io-client.
- **Backend**: Node.js, Express.js, Socket.io, JWT.
- **Database**: MongoDB (Mongoose).

## Installation & Setup

### Prerequisites

- Node.js (v16+)
- MongoDB (Local or Atlas)

### Step 1: Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Open `.env` file and update your `MONGO_URI` and `JWT_SECRET`.
4. Start the server:
   ```bash
   npm start
   ```
   *The server will run on http://localhost:5000*

### Step 2: Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The client will run on http://localhost:5173*

## User Roles

- **User**: Register as a 'User' to create and manage your own tickets.
- **Admin**: Register as 'Support Staff (Admin)' to view all system tickets, update statuses, and respond to users.

## Folder Structure

```
├── client/             # React frontend
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── context/    # AuthContext for state
│   │   ├── pages/      # Route pages
│   │   └── utils/      # API configuration
├── server/             # Node.js backend
│   ├── config/         # DB connection
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth & validation
│   ├── models/         # Mongoose schemas
│   └── routes/         # API endpoints
```
