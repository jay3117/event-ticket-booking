
from fastapi import FastAPI, Depends
from app.events import router as events_router
from app.auth import router as auth_router
from app.venues import router as venues_router
from app.dependencies import get_current_user
from app.models import User
from fastapi.middleware.cors import CORSMiddleware
from app.bookings import router as bookings_router
from app.payments import router as payments_router

app = FastAPI(
    title="Event Ticket Booking API",
    description="Backend API for an Event Ticket Booking System",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Inside app setup
app.include_router(auth_router)
app.include_router(venues_router)
app.include_router(events_router)
app.include_router(payments_router)
app.include_router(bookings_router)


@app.get("/")
def home():
    return {"message": "Event Ticket Booking API is running!"}


# Protected test endpoint
@app.get("/users/me")
def read_current_user(
    current_user: User = Depends(get_current_user)
):
    return {
        "user_id": current_user.user_id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role
    }
