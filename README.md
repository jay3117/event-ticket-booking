# Event Ticket Booking System

A web-based Event Ticket Booking System built using **FastAPI** and **MySQL**. The project aims to provide a platform where users can explore events and book tickets online.

## Project Overview

The Event Ticket Booking System is designed to simplify event discovery and ticket booking. It will provide separate functionality for customers and administrators.

## Technologies Used

- **Backend:** Python, FastAPI
- **Database:** MySQL
- **ORM:** SQLAlchemy
- **Data Validation:** Pydantic
- **Authentication:** JWT
- **Password Security:** Argon2
- **Testing:** Pytest, HTTPX
- **Version Control:** Git and GitHub

## Project Structure

```text
event-ticket-booking/
│
├── app/
│   ├── __init__.py
│   └── main.py
│
├── tests/
│   └── __init__.py
│
└── .gitignore
```

## Planned Features

- User registration and login
- Customer and admin roles
- Event management
- Venue management
- Event browsing
- Online ticket booking
- Booking management
- Payment integration
- Secure authentication

## Current Development Status

- [x] FastAPI project initialized
- [x] Basic API endpoint created
- [x] MySQL database created
- [x] Users table created
- [x] Venues table created
- [x] Events table created
- [x] GitHub repository initialized
- [ ] Database connection with FastAPI
- [ ] User registration and login
- [ ] Event management APIs
- [ ] Ticket booking system
- [ ] Payment integration
- [ ] Testing

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/jay3117/event-ticket-booking.git
   ```

2. Navigate to the project directory:

   ```bash
   cd event-ticket-booking
   ```

3. Create a virtual environment:

   ```bash
   python -m venv .venv
   ```

4. Activate the environment on Windows:

   ```bash
   .venv\Scripts\activate
   ```

5. Install dependencies:

   ```bash
   python -m pip install fastapi uvicorn sqlalchemy "pydantic[email]" PyJWT "pwdlib[argon2]" pytest httpx
   ```

6. Start the development server:

   ```bash
   python -m uvicorn app.main:app --reload
   ```

7. Open API documentation:

   http://127.0.0.1:8000/docs

## Database

Database Name: `event_ticket_booking`

Current tables:

- users
- venues
- events

## Developer

GitHub: [@jay3117](https://github.com/jay3117)

---

This project is currently under active development.
