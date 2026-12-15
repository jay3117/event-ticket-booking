from sqlalchemy import Date, Time, DECIMAL, ForeignKey
from sqlalchemy import Column, Integer, String, Enum, TIMESTAMP
from sqlalchemy.sql import func
from sqlalchemy import DateTime
from sqlalchemy import Boolean

from app.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum("customer", "admin"), default="customer")
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
class Venue(Base):
    __tablename__ = "venues"

    venue_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    venue_name = Column(String(150), nullable=False)
    address = Column(String, nullable=False)
    city = Column(String(100), nullable=False)
    capacity = Column(Integer, nullable=False)

class Event(Base):
    __tablename__ = "events"

    event_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    event_name = Column(String(200), nullable=False)
    description = Column(String, nullable=True)
    venue_id = Column(Integer, ForeignKey("venues.venue_id"), nullable=False)
    event_date = Column(Date, nullable=False)
    event_time = Column(Time, nullable=False)
    ticket_price = Column(DECIMAL(10, 2), nullable=False)
    total_tickets = Column(Integer, nullable=False)
    available_tickets = Column(Integer, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp())
class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    token_hash = Column(String(255), unique=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)

class Booking(Base):
    __tablename__ = "bookings"

    booking_id = Column(
        Integer, primary_key=True, index=True, autoincrement=True
    )
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.event_id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    total_amount = Column(DECIMAL(10, 2), nullable=False)
    booking_status = Column(
        Enum("pending", "confirmed", "cancelled"),
        default="pending"
    )
    created_at = Column(
        TIMESTAMP, server_default=func.current_timestamp()
    )
class Payment(Base):
    __tablename__ = "payments"

    payment_id = Column(
        Integer, primary_key=True, index=True, autoincrement=True
    )
    booking_id = Column(
        Integer, ForeignKey("bookings.booking_id"), nullable=False
    )
    amount = Column(DECIMAL(10, 2), nullable=False)
    payment_method = Column(String(50), nullable=True)
    transaction_id = Column(String(255), unique=True, nullable=True)
    payment_status = Column(
    Enum("pending", "successful", "failed", "cancelled"),
    default="pending"
)
    created_at = Column(
        TIMESTAMP, server_default=func.current_timestamp()
    )    