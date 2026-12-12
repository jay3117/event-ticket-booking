
from fastapi import FastAPI

app = FastAPI(
    title="Event Ticket Booking API",
    description="Backend API for an Event Ticket Booking System",
    version="1.0.0"
)

@app.get("/")
def home():
    return {"message": "Event Ticket Booking API is running!"}
