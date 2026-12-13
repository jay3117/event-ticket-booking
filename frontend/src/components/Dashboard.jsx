
import { useCallback, useEffect, useState } from 'react';

const API = 'http://127.0.0.1:8000';

function Dashboard({ onLogout, onBackToEvents }) {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState('Loading dashboard...');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('access_token');

  const loadDashboard = useCallback(async () => {
    if (!token) {
      setMessage('Please login first.');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [userResponse, bookingResponse] = await Promise.all([
        fetch(`${API}/users/me`, { headers }),
        fetch(`${API}/bookings/my`, { headers })
      ]);

      if (!userResponse.ok || !bookingResponse.ok) {
        throw new Error('Could not load dashboard data.');
      }

      const [userData, bookingData] = await Promise.all([
        userResponse.json(),
        bookingResponse.json()
      ]);

      setUser(userData);
      setBookings(bookingData);
      setMessage('');
    } catch (err) {
      setMessage(err.message);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCancel(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `${API}/bookings/${bookingId}/cancel`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Booking could not be cancelled.');
      }

      setError('');
      setMessage(data.message);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    onLogout();
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Welcome, {user?.full_name || 'User'}!</h2>
        <p>Your Eventify Dashboard</p>

        <h3>My Bookings</h3>

        {message && <p>{message}</p>}
        {error && <p style={{ color: '#ff7777' }}>{error}</p>}

        {bookings.map(booking => {
          const eventStart = new Date(
            `${booking.event_date}T${booking.event_time || '23:59:59'}`
          );

          const canCancel =
            booking.booking_status !== 'cancelled' &&
            eventStart > new Date();

          return (
            <div
              key={booking.booking_id}
              style={{
                border: '1px solid #555',
                borderRadius: '10px',
                padding: '14px',
                margin: '14px 0'
              }}
            >
              <p>Booking ID: {booking.booking_id}</p>
              <p>Event: {booking.event_name}</p>
              <p>Event Date: {booking.event_date}</p>
              <p>Quantity: {booking.quantity}</p>
              <p>Total: ₹{booking.total_amount}</p>
              <p>Status: {booking.booking_status}</p>

              {canCancel && (
                <button
                  onClick={() => handleCancel(booking.booking_id)}
                  disabled={loading}
                  style={{
                    background: '#d94b4b',
                    color: 'white',
                    padding: '10px 15px',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  {loading ? 'Please wait...' : 'Cancel Booking'}
                </button>
              )}
            </div>
          );
        })}

        {!message && bookings.length === 0 && (
          <p>You haven't booked any events yet.</p>
        )}

        <button
          onClick={onBackToEvents}
          style={{ marginRight: '10px' }}
        >
          Back to Events
        </button>

        <button onClick={handleLogout}>Logout</button>
      </div>
    </div>
  );
}

export default Dashboard;
