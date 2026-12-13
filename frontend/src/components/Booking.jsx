import { useState } from 'react';

function Booking({ event, onBack }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);

  const totalAmount = event.ticket_price * quantity;

  const handleBooking = async () => {
    const token = localStorage.getItem('access_token');

    if (!token) {
      setMessage('Please login first.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('http://127.0.0.1:8000/bookings/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          event_id: event.event_id,
          quantity: quantity
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Booking failed');
      }

      setBooking(data);
      setMessage('Your ticket booking was successful!');

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Book Your Tickets</h2>

        <h3>{event.event_name}</h3>

        <p>Ticket Price: ₹{event.ticket_price}</p>

        <label>Number of Tickets</label>

        <input
          type="number"
          min="1"
          max={event.available_tickets}
          value={quantity}
          onChange={(e) => {
            const value = Number(e.target.value);
            if (value >= 1 && value <= event.available_tickets) {
              setQuantity(value);
            }
          }}
        />

        <h3>Total Amount: ₹{totalAmount}</h3>

        <button onClick={handleBooking} disabled={loading || !!booking}>
          {loading ? 'Booking...' : 'Confirm Booking'}
        </button>

        {message && <p>{message}</p>}

        {booking && (
          <div>
            <p>Booking ID: {booking.booking_id}</p>
            <p>Status: {booking.booking_status}</p>
            <p>Remaining Tickets: {booking.remaining_tickets}</p>
          </div>
        )}

        <button onClick={onBack}>Back to Events</button>
      </div>
    </div>
  );
}

export default Booking;