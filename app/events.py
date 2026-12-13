
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models import Event, Venue, User, Booking
from app.schemas import EventCreate, EventUpdate, SeatsAdd

router = APIRouter(prefix="/events", tags=["Events"])


# Create a new event (Admin only)
@router.post("/")
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can create events"
        )

    venue = db.query(Venue).filter(
        Venue.venue_id == event.venue_id
    ).first()

    if venue is None:
        raise HTTPException(
            status_code=404,
            detail="Venue not found"
        )

    new_event = Event(
        event_name=event.event_name,
        description=event.description,
        venue_id=event.venue_id,
        event_date=event.event_date,
        event_time=event.event_time,
        ticket_price=event.ticket_price,
        total_tickets=event.total_tickets,
        available_tickets=event.total_tickets
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return {
        "message": "Event created successfully",
        "event_id": new_event.event_id,
        "event_name": new_event.event_name
    }


# Get all events
@router.get("/")
def get_events(db: Session = Depends(get_db)):
    events = db.query(Event).all()

    return [
        {
            "event_id": event.event_id,
            "event_name": event.event_name,
            "description": event.description,
            "venue_id": event.venue_id,
            "event_date": event.event_date,
            "event_time": event.event_time,
            "ticket_price": float(event.ticket_price),
            "total_tickets": event.total_tickets,
            "available_tickets": event.available_tickets
        }
        for event in events
    ]


# Update an event (Admin only)
@router.put("/{event_id}")
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can update events"
        )

    event = db.query(Event).filter(
        Event.event_id == event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    updates = event_data.dict(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No event details provided for update"
        )

    if "venue_id" in updates:
        venue = db.query(Venue).filter(
            Venue.venue_id == updates["venue_id"]
        ).first()

        if venue is None:
            raise HTTPException(
                status_code=404,
                detail="Venue not found"
            )

    if "total_tickets" in updates:
        sold_tickets = event.total_tickets - event.available_tickets

        if updates["total_tickets"] < sold_tickets:
            raise HTTPException(
                status_code=400,
                detail=f"Total tickets cannot be less than already sold tickets ({sold_tickets})"
            )

        event.available_tickets = (
            updates["total_tickets"] - sold_tickets
        )

    for field, value in updates.items():
        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return {
        "message": "Event updated successfully",
        "event_id": event.event_id
    }


# Delete an event (Admin only)
@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can delete events"
        )

    event = db.query(Event).filter(
        Event.event_id == event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    existing_booking = db.query(Booking).filter(
        Booking.event_id == event_id
    ).first()

    if existing_booking:
        raise HTTPException(
            status_code=400,
            detail="This event cannot be deleted because booking records exist"
        )

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully",
        "event_id": event_id
    }


# Add more seats to an event (Admin only)
@router.post("/{event_id}/add-seats")
def add_seats(
    event_id: int,
    seat_data: SeatsAdd,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can add seats"
        )

    event = db.query(Event).filter(
        Event.event_id == event_id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    event.total_tickets += seat_data.seats
    event.available_tickets += seat_data.seats

    db.commit()
    db.refresh(event)

    return {
        "message": "Seats added successfully",
        "event_id": event.event_id,
        "total_tickets": event.total_tickets,
        "available_tickets": event.available_tickets
    }
