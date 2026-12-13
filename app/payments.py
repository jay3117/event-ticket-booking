
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user
from app.models import Payment, Booking, User, Event
from app.schemas import PaymentCreate

router = APIRouter(prefix="/payments", tags=["Payments"])


# Create a payment record (Customer only)
@router.post("/")
def create_payment(
    payment: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "customer":
        raise HTTPException(
            status_code=403,
            detail="Only customers can make payments"
        )

    booking = db.query(Booking).filter(
        Booking.booking_id == payment.booking_id,
        Booking.user_id == current_user.user_id
    ).first()

    if booking is None:
        raise HTTPException(status_code=404, detail="Booking not found")

    if booking.booking_status != "pending":
        raise HTTPException(
            status_code=400,
            detail="This booking cannot be paid"
        )

    existing_payment = db.query(Payment).filter(
        Payment.booking_id == booking.booking_id,
        Payment.payment_status.in_(["pending", "successful"])
    ).first()

    if existing_payment:
        raise HTTPException(
            status_code=400,
            detail="A payment already exists for this booking"
        )

    new_payment = Payment(
        booking_id=booking.booking_id,
        amount=booking.total_amount,
        payment_method=payment.payment_method,
        payment_status="pending"
    )

    try:
        db.add(new_payment)
        db.commit()
        db.refresh(new_payment)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Payment record could not be created"
        )

    return {
        "message": "Payment record created successfully",
        "payment_id": new_payment.payment_id,
        "booking_id": new_payment.booking_id,
        "amount": float(new_payment.amount),
        "payment_method": new_payment.payment_method,
        "payment_status": new_payment.payment_status
    }


# Get payment records of the logged-in customer
@router.get("/my")
def get_my_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    payments = db.query(Payment, Booking).join(
        Booking, Payment.booking_id == Booking.booking_id
    ).filter(
        Booking.user_id == current_user.user_id
    ).all()

    return [
        {
            "payment_id": payment.payment_id,
            "booking_id": booking.booking_id,
            "amount": float(payment.amount),
            "payment_method": payment.payment_method,
            "payment_status": payment.payment_status,
            "created_at": payment.created_at
        }
        for payment, booking in payments
    ]


# Get all payment records (Admin only)
@router.get("/all")
def get_all_payments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admins can view all payments"
        )

    records = db.query(Payment, Booking, User, Event).join(
        Booking, Payment.booking_id == Booking.booking_id
    ).join(
        User, Booking.user_id == User.user_id
    ).join(
        Event, Booking.event_id == Event.event_id
    ).order_by(
        Payment.created_at.desc()
    ).all()

    return [
        {
            "payment_id": payment.payment_id,
            "booking_id": booking.booking_id,
            "customer_name": user.full_name,
            "customer_email": user.email,
            "event_name": event.event_name,
            "amount": float(payment.amount),
            "payment_method": payment.payment_method,
            "transaction_id": payment.transaction_id,
            "payment_status": payment.payment_status,
            "created_at": payment.created_at
        }
        for payment, booking, user, event in records
    ]
