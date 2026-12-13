
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models import Venue, User
from app.schemas import VenueCreate

router = APIRouter(prefix="/venues", tags=["Venues"])


# Create a new venue (Admin only)
@router.post("/")
def create_venue(
    venue: VenueCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can create venues"
        )

    new_venue = Venue(
        venue_name=venue.venue_name,
        address=venue.address,
        city=venue.city,
        capacity=venue.capacity
    )

    db.add(new_venue)
    db.commit()
    db.refresh(new_venue)

    return {
        "message": "Venue created successfully",
        "venue_id": new_venue.venue_id,
        "venue_name": new_venue.venue_name
    }


# Get all venues
@router.get("/")
def get_venues(db: Session = Depends(get_db)):
    venues = db.query(Venue).all()

    return [
        {
            "venue_id": venue.venue_id,
            "venue_name": venue.venue_name,
            "address": venue.address,
            "city": venue.city,
            "capacity": venue.capacity
        }
        for venue in venues
    ]
