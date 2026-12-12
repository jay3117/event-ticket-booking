
from fastapi import FastAPI, Depends

from app.auth import router as auth_router
from app.dependencies import get_current_user
from app.models import User

app = FastAPI(
    title="Event Ticket Booking API",
    description="Backend API for an Event Ticket Booking System",
    version="1.0.0"
)

app.include_router(auth_router)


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
