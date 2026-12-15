
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.dependencies import get_db, get_current_user
from app.models import Booking, Event, User, Payment
from app.schemas import BookingCreate

router = APIRouter(prefix="/bookings", tags=["Bookings"])


# Create a new booking (Customer only)
@router.post("/")
def create_booking(
    booking: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can book tickets"
        )

    event = db.query(Event).filter(
        Event.event_id == booking.event_id
    ).with_for_update().first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    if event.available_tickets < booking.quantity:
        raise HTTPException(
            status_code=400,
            detail="Not enough tickets available"
        )

    total_amount = float(event.ticket_price) * booking.quantity

    new_booking = Booking(
        user_id=current_user.user_id,
        event_id=event.event_id,
        quantity=booking.quantity,
        total_amount=total_amount,
        booking_status="pending"
    )

    try:
        event.available_tickets -= booking.quantity
        db.add(new_booking)
        db.commit()
        db.refresh(new_booking)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Booking could not be created"
        )
    return {
        "message": "Booking created successfully",
        "booking_id": new_booking.booking_id,
        "event_name": event.event_name,
        "quantity": new_booking.quantity,
        "total_amount": float(new_booking.total_amount),
        "booking_status": new_booking.booking_status,
        "remaining_tickets": event.available_tickets
    }


# Get bookings of the logged-in customer
@router.get("/my")
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = db.query(Booking, Event).join(
        Event, Booking.event_id == Event.event_id
    ).filter(
        Booking.user_id == current_user.user_id
    ).all()

    return [
        {
            "booking_id": booking.booking_id,
            "event_name": event.event_name,
            "event_date": event.event_date,
            "quantity": booking.quantity,
            "total_amount": float(booking.total_amount),
            "booking_status": booking.booking_status
        }
        for booking, event in bookings
    ]


# Cancel a booking (Customer only)
@router.delete("/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can cancel bookings"
        )

    booking = db.query(Booking).filter(
        Booking.booking_id == booking_id,
        Booking.user_id == current_user.user_id
    ).with_for_update().first()

    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.booking_status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking is already cancelled")

    event = db.query(Event).filter(
        Event.event_id == booking.event_id
    ).with_for_update().first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    event_start = datetime.combine(event.event_date, event.event_time)

    if datetime.now() >= event_start:
        raise HTTPException(
            status_code=400,
            detail="Booking cannot be cancelled after the event starts"
        )

    try:
        booking.booking_status = "cancelled"
        event.available_tickets += booking.quantity

        payment = db.query(Payment).filter(
            Payment.booking_id == booking.booking_id,
            Payment.payment_status == "pending"
        ).first()

        if payment:
            payment.payment_status = "cancelled"

        db.commit()
        db.refresh(booking)

        return {
            "message": "Booking cancelled successfully",
            "booking_id": booking.booking_id,
            "booking_status": booking.booking_status,
            "payment_status": payment.payment_status if payment else "no payment found",
            "available_tickets": event.available_tickets
        }

    except Exception as e:
        import traceback
        db.rollback()
        print("CANCELLATION ERROR:", repr(e), flush=True)
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail="Booking cancellation failed"
        )

# Get all bookings (Admin only)
@router.get("/all")
def get_all_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can view all bookings"
        )

    records = db.query(Booking, User, Event).join(
        User, Booking.user_id == User.user_id
    ).join(
        Event, Booking.event_id == Event.event_id
    ).order_by(
        Booking.created_at.desc()
    ).all()

    return [
        {
            "booking_id": booking.booking_id,
            "customer_id": user.user_id,
            "customer_name": user.full_name,
            "customer_email": user.email,
            "event_id": event.event_id,
            "event_name": event.event_name,
            "quantity": booking.quantity,
            "total_amount": float(booking.total_amount),
            "booking_status": booking.booking_status,
            "created_at": booking.created_at
        }
        for booking, user, event in records
    ]
