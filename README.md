# Event Ticket Booking System

A full-stack web-based Event Ticket Booking System built using **React, FastAPI, and MySQL**. The application allows customers to explore events, book tickets, and manage their bookings, while administrators can manage venues, events, bookings, and payments.

## Project Overview

Eventify is designed to simplify event discovery and ticket booking through a user-friendly web interface and secure backend APIs.

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication
- Argon2 Password Hashing

### Database
- MySQL

### Tools
- Git and GitHub
- Swagger UI
- Pytest
- HTTPX

## Features

### Customer
- User Registration and Login
- Secure Password Hashing
- Forgot Password and Password Reset through Email
- Browse Available Events
- View Event Details
- Book Event Tickets
- View Booking History

### Administrator
- Admin Login
- Admin Dashboard
- Add and View Venues
- Add and View Events
- Edit Events
- Delete Events (when no booking records exist)
- Add Additional Event Seats
- View All Bookings
- View All Payments

## Project Structure

```text
event-ticket-booking/
│
├── app/
│   ├── main.py
│   ├── auth.py
│   ├── events.py
│   ├── venues.py
│   ├── bookings.py
│   ├── payments.py
│   ├── models.py
│   ├── schemas.py
│   └── database.py
│
├── tests/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── ...
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

## Database

Database Name: `event_ticket_booking`

Tables:
- users
- venues
- events
- password_reset_tokens
- bookings
- payments

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/jay3117/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Backend Setup

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install backend dependencies:

```bash
python -m pip install fastapi uvicorn sqlalchemy pymysql "pydantic[email]" PyJWT "pwdlib[argon2]" python-dotenv pytest httpx
```

Configure your database and email credentials in a local `.env` file using `.env.example` as a reference.

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

Swagger API Documentation: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173/

## Payment Information

The current payment module manages payment records and payment statuses. It does not process real financial transactions. A payment gateway integration is required for actual online payments.

## Developer

GitHub: [@jay3117](https://github.com/jay3117)

---

**Project:** Event Ticket Booking System  
**Status:** Core application features implemented.

## My AI Usage

### AI Tools Used
- ChatGPT

### How AI Was Used
- Used ChatGPT to understand project requirements and plan development.
- Took help with backend API development using FastAPI.
- Took help with frontend development using React and CSS.
- Used AI assistance to understand errors, debug code, and improve functionality.
- Used AI to understand database operations and API integration.

### Reflection on AI Usage
AI assistance helped me understand unfamiliar concepts, solve development issues, and complete tasks more efficiently. I reviewed and tested the suggested changes while developing the project. AI was used as a supporting tool, and I learned about the implementation throughout the process.