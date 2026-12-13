
from datetime import date, time

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str = Field(min_length=8)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class PasswordReset(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class VenueCreate(BaseModel):
    venue_name: str = Field(min_length=2, max_length=150)
    address: str
    city: str = Field(min_length=2, max_length=100)
    capacity: int = Field(gt=0)


class EventCreate(BaseModel):
    event_name: str = Field(min_length=2, max_length=200)
    description: str | None = None
    venue_id: int = Field(gt=0)
    event_date: date
    event_time: time
    ticket_price: float = Field(ge=0)
    total_tickets: int = Field(gt=0)


class EventUpdate(BaseModel):
    event_name: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None
    venue_id: int | None = Field(default=None, gt=0)
    event_date: date | None = None
    event_time: time | None = None
    ticket_price: float | None = Field(default=None, ge=0)
    total_tickets: int | None = Field(default=None, gt=0)


class SeatsAdd(BaseModel):
    seats: int = Field(gt=0)


class BookingCreate(BaseModel):
    event_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class PaymentCreate(BaseModel):
    booking_id: int = Field(gt=0)
    payment_method: str = Field(min_length=2, max_length=50)
