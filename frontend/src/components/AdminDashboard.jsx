
import { useCallback, useEffect, useState } from 'react';

const API = 'http://127.0.0.1:8000';

function AdminDashboard({ onLogout }) {
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [venueForm, setVenueForm] = useState({
    venue_name: '',
    address: '',
    city: '',
    capacity: ''
  });

  const [eventForm, setEventForm] = useState({
    event_name: '',
    description: '',
    venue_id: '',
    event_date: '',
    event_time: '',
    ticket_price: '',
    total_tickets: ''
  });

  const token = localStorage.getItem('access_token');

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const responses = await Promise.all([
        fetch(`${API}/events/`, { headers }),
        fetch(`${API}/venues/`, { headers }),
        fetch(`${API}/bookings/all`, { headers }),
        fetch(`${API}/payments/all`, { headers })
      ]);

      for (const response of responses) {
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(
            data.detail || `Dashboard loading failed: ${response.status}`
          );
        }
      }

      const [eventData, venueData, bookingData, paymentData] =
        await Promise.all(responses.map(res => res.json()));

      setEvents(eventData);
      setVenues(venueData);
      setBookings(bookingData);
      setPayments(paymentData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function sendRequest(url, method, body) {
    const response = await fetch(url, {
      method,
      headers: {
        ...headers,
        'Content-Type': 'application/json'
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || data.message || 'Request failed.');
    }

    return data;
  }

  async function handleAddVenue(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await sendRequest(`${API}/venues/`, 'POST', {
        ...venueForm,
        capacity: Number(venueForm.capacity)
      });

      setMessage('Venue added successfully!');
      setVenueForm({
        venue_name: '',
        address: '',
        city: '',
        capacity: ''
      });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddEvent(e) {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await sendRequest(`${API}/events/`, 'POST', {
        ...eventForm,
        venue_id: Number(eventForm.venue_id),
        ticket_price: Number(eventForm.ticket_price),
        total_tickets: Number(eventForm.total_tickets)
      });

      setMessage('Event added successfully!');
      setEventForm({
        event_name: '',
        description: '',
        venue_id: '',
        event_date: '',
        event_time: '',
        ticket_price: '',
        total_tickets: ''
      });

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEditing(event) {
    setEditingEvent({
      event_id: event.event_id,
      event_name: event.event_name,
      description: event.description || '',
      venue_id: String(event.venue_id),
      event_date: String(event.event_date).slice(0, 10),
      event_time: String(event.event_time).slice(0, 5),
      ticket_price: String(event.ticket_price),
      total_tickets: String(event.total_tickets)
    });

    setMessage('');
    setError('');
  }

  async function handleUpdateEvent(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      const eventId = editingEvent.event_id;

      await sendRequest(`${API}/events/${eventId}`, 'PUT', {
        event_name: editingEvent.event_name,
        description: editingEvent.description,
        venue_id: Number(editingEvent.venue_id),
        event_date: editingEvent.event_date,
        event_time: editingEvent.event_time,
        ticket_price: Number(editingEvent.ticket_price),
        total_tickets: Number(editingEvent.total_tickets)
      });

      setEditingEvent(null);
      setMessage('Event updated successfully!');
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteEvent(event) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.event_name}"?`
    );

    if (!confirmed) return;

    setMessage('');
    setError('');

    try {
      await sendRequest(`${API}/events/${event.event_id}`, 'DELETE');

      setMessage('Event deleted successfully!');
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSeats(event) {
    const seats = window.prompt(
      `How many seats do you want to add to ${event.event_name}?`
    );

    if (seats === null) return;

    const quantity = Number(seats);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError('Please enter a valid positive number of seats.');
      return;
    }

    setMessage('');
    setError('');

    try {
      await sendRequest(
        `${API}/events/${event.event_id}/add-seats`,
        'POST',
        { seats: quantity }
      );

      setMessage(`${quantity} seats added successfully!`);
      await loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  }

  const sectionStyle = {
    background: '#17172b',
    padding: '22px',
    borderRadius: '14px',
    marginTop: '22px',
    overflowX: 'auto'
  };

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px',
    margin: '7px 0 14px',
    borderRadius: '7px',
    border: '1px solid #555',
    background: '#101020',
    color: 'white'
  };

  const buttonStyle = {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '7px',
    background: '#8054e9',
    color: 'white',
    cursor: 'pointer',
    fontWeight: 'bold',
    margin: '3px'
  };

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '650px',
    marginTop: '12px'
  };

  const cellStyle = {
    padding: '11px',
    borderBottom: '1px solid #39394e',
    textAlign: 'left',
    fontSize: '14px'
  };

  function formatDate(value) {
    if (!value) return '-';
    return new Date(value).toLocaleDateString('en-IN');
  }

  function formatDateTime(value) {
    if (!value) return '-';
    return new Date(value).toLocaleString('en-IN');
  }

  function statusStyle(status) {
    if (status === 'successful' || status === 'confirmed') {
      return { color: '#65df9b', fontWeight: 'bold' };
    }

    if (status === 'failed' || status === 'cancelled') {
      return { color: '#ff7777', fontWeight: 'bold' };
    }

    return { color: '#ffd166', fontWeight: 'bold' };
  }

  return (
    <div className="auth-container" style={{ alignItems: 'flex-start' }}>
      <div
        className="auth-form"
        style={{ width: 'min(1100px, 95vw)', maxWidth: '1100px' }}
      >
        <h1 style={{
          fontSize: '32px',
          lineHeight: '1.3',
          margin: '0 0 12px',
          textAlign: 'center'
        }}>
          Admin Dashboard
        </h1>

        <p style={{ textAlign: 'center' }}>
          Manage venues, events, bookings and payments.
        </p>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          marginTop: '20px'
        }}>
          <span>Events: {events.length}</span>
          <span>Venues: {venues.length}</span>
          <span>Bookings: {bookings.length}</span>
          <span>Payments: {payments.length}</span>
        </div>

        {message && (
          <p style={{ color: '#65df9b', marginTop: '16px' }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{ color: '#ff7777', marginTop: '16px' }}>
            {error}
          </p>
        )}

        {loading && <p>Loading dashboard...</p>}

        {/* Add Venue */}
        <section style={sectionStyle}>
          <h2>Add New Venue</h2>

          <form onSubmit={handleAddVenue}>
            <label>Venue Name</label>
            <input
              style={inputStyle}
              required
              minLength="2"
              value={venueForm.venue_name}
              onChange={e => setVenueForm({
                ...venueForm,
                venue_name: e.target.value
              })}
              placeholder="Enter venue name"
            />

            <label>Address</label>
            <input
              style={inputStyle}
              required
              value={venueForm.address}
              onChange={e => setVenueForm({
                ...venueForm,
                address: e.target.value
              })}
              placeholder="Enter full address"
            />

            <label>City</label>
            <input
              style={inputStyle}
              required
              minLength="2"
              value={venueForm.city}
              onChange={e => setVenueForm({
                ...venueForm,
                city: e.target.value
              })}
              placeholder="Enter city"
            />

            <label>Capacity</label>
            <input
              style={inputStyle}
              type="number"
              min="1"
              required
              value={venueForm.capacity}
              onChange={e => setVenueForm({
                ...venueForm,
                capacity: e.target.value
              })}
              placeholder="Enter venue capacity"
            />

            <button style={buttonStyle} type="submit">
              Add Venue
            </button>
          </form>
        </section>

        {/* All Venues */}
        <section style={sectionStyle}>
          <h2>All Venues ({venues.length})</h2>

          {venues.length === 0 ? (
            <p>No venues found.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  {['ID', 'Venue', 'Address', 'City', 'Capacity'].map(item => (
                    <th key={item} style={cellStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {venues.map(venue => (
                  <tr key={venue.venue_id}>
                    <td style={cellStyle}>{venue.venue_id}</td>
                    <td style={cellStyle}>{venue.venue_name}</td>
                    <td style={cellStyle}>{venue.address}</td>
                    <td style={cellStyle}>{venue.city}</td>
                    <td style={cellStyle}>{venue.capacity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* Add Event */}
        <section style={sectionStyle}>
          <h2>Add New Event</h2>

          <form onSubmit={handleAddEvent}>
            <label>Event Name</label>
            <input
              style={inputStyle}
              required
              minLength="2"
              value={eventForm.event_name}
              onChange={e => setEventForm({
                ...eventForm,
                event_name: e.target.value
              })}
              placeholder="Enter event name"
            />

            <label>Description</label>
            <textarea
              style={inputStyle}
              rows="3"
              value={eventForm.description}
              onChange={e => setEventForm({
                ...eventForm,
                description: e.target.value
              })}
              placeholder="Enter event description"
            />

            <label>Select Venue</label>
            <select
              style={inputStyle}
              required
              value={eventForm.venue_id}
              onChange={e => setEventForm({
                ...eventForm,
                venue_id: e.target.value
              })}
            >
              <option value="">Choose a venue</option>
              {venues.map(venue => (
                <option key={venue.venue_id} value={venue.venue_id}>
                  {venue.venue_name} - {venue.city}
                </option>
              ))}
            </select>

            <label>Event Date</label>
            <input
              style={inputStyle}
              type="date"
              required
              value={eventForm.event_date}
              onChange={e => setEventForm({
                ...eventForm,
                event_date: e.target.value
              })}
            />

            <label>Event Time</label>
            <input
              style={inputStyle}
              type="time"
              required
              value={eventForm.event_time}
              onChange={e => setEventForm({
                ...eventForm,
                event_time: e.target.value
              })}
            />

            <label>Ticket Price (₹)</label>
            <input
              style={inputStyle}
              type="number"
              min="0"
              step="0.01"
              required
              value={eventForm.ticket_price}
              onChange={e => setEventForm({
                ...eventForm,
                ticket_price: e.target.value
              })}
            />

            <label>Total Tickets</label>
            <input
              style={inputStyle}
              type="number"
              min="1"
              required
              value={eventForm.total_tickets}
              onChange={e => setEventForm({
                ...eventForm,
                total_tickets: e.target.value
              })}
            />

            <button
              style={buttonStyle}
              type="submit"
              disabled={venues.length === 0}
            >
              Add Event
            </button>

            {venues.length === 0 && (
              <p>Add a venue before creating an event.</p>
            )}
          </form>
        </section>

        {/* Edit Event Form */}
        {editingEvent && (
          <section style={{
            ...sectionStyle,
            border: '1px solid #8054e9'
          }}>
            <h2>Edit Event #{editingEvent.event_id}</h2>

            <form onSubmit={handleUpdateEvent}>
              <label>Event Name</label>
              <input
                style={inputStyle}
                required
                minLength="2"
                value={editingEvent.event_name}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  event_name: e.target.value
                })}
              />

              <label>Description</label>
              <textarea
                style={inputStyle}
                rows="3"
                value={editingEvent.description}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  description: e.target.value
                })}
              />

              <label>Venue</label>
              <select
                style={inputStyle}
                required
                value={editingEvent.venue_id}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  venue_id: e.target.value
                })}
              >
                {venues.map(venue => (
                  <option key={venue.venue_id} value={venue.venue_id}>
                    {venue.venue_name} - {venue.city}
                  </option>
                ))}
              </select>

              <label>Event Date</label>
              <input
                style={inputStyle}
                type="date"
                required
                value={editingEvent.event_date}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  event_date: e.target.value
                })}
              />

              <label>Event Time</label>
              <input
                style={inputStyle}
                type="time"
                required
                value={editingEvent.event_time}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  event_time: e.target.value
                })}
              />

              <label>Ticket Price (₹)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="0.01"
                required
                value={editingEvent.ticket_price}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  ticket_price: e.target.value
                })}
              />

              <label>Total Tickets</label>
              <input
                style={inputStyle}
                type="number"
                min="1"
                required
                value={editingEvent.total_tickets}
                onChange={e => setEditingEvent({
                  ...editingEvent,
                  total_tickets: e.target.value
                })}
              />

              <button style={buttonStyle} type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                style={{ ...buttonStyle, background: '#555' }}
                type="button"
                onClick={() => setEditingEvent(null)}
              >
                Cancel
              </button>
            </form>
          </section>
        )}

        {/* All Events */}
        <section style={sectionStyle}>
          <h2>All Events ({events.length})</h2>

          {events.length === 0 ? (
            <p>No events found.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  {[
                    'ID', 'Event', 'Venue', 'Date', 'Price',
                    'Available', 'Total', 'Actions'
                  ].map(item => (
                    <th key={item} style={cellStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map(event => {
                  const venue = venues.find(
                    item => item.venue_id === event.venue_id
                  );

                  return (
                    <tr key={event.event_id}>
                      <td style={cellStyle}>{event.event_id}</td>
                      <td style={cellStyle}>{event.event_name}</td>
                      <td style={cellStyle}>
                        {venue?.venue_name || event.venue_id}
                      </td>
                      <td style={cellStyle}>{formatDate(event.event_date)}</td>
                      <td style={cellStyle}>₹{event.ticket_price}</td>
                      <td style={cellStyle}>{event.available_tickets}</td>
                      <td style={cellStyle}>{event.total_tickets}</td>
                      <td style={cellStyle}>
                        <button
                          style={buttonStyle}
                          onClick={() => startEditing(event)}
                        >
                          Edit
                        </button>

                        <button
                          style={{ ...buttonStyle, background: '#168c63' }}
                          onClick={() => handleAddSeats(event)}
                        >
                          Add Seats
                        </button>

                        <button
                          style={{ ...buttonStyle, background: '#d94b4b' }}
                          onClick={() => handleDeleteEvent(event)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        {/* All Bookings */}
        <section style={sectionStyle}>
          <h2>All Bookings ({bookings.length})</h2>

          {bookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  {[
                    'Booking ID', 'Customer', 'Email', 'Event',
                    'Tickets', 'Amount', 'Status', 'Date'
                  ].map(item => (
                    <th key={item} style={cellStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map(booking => (
                  <tr key={booking.booking_id}>
                    <td style={cellStyle}>{booking.booking_id}</td>
                    <td style={cellStyle}>{booking.customer_name}</td>
                    <td style={cellStyle}>{booking.customer_email}</td>
                    <td style={cellStyle}>{booking.event_name}</td>
                    <td style={cellStyle}>{booking.quantity}</td>
                    <td style={cellStyle}>₹{booking.total_amount}</td>
                    <td style={{ ...cellStyle, ...statusStyle(booking.booking_status) }}>
                      {booking.booking_status}
                    </td>
                    <td style={cellStyle}>{formatDateTime(booking.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {/* All Payments */}
        <section style={sectionStyle}>
          <h2>All Payments ({payments.length})</h2>

          {payments.length === 0 ? (
            <p>No payment records found.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  {[
                    'Payment ID', 'Booking ID', 'Customer', 'Email',
                    'Event', 'Amount', 'Method', 'Transaction ID',
                    'Status', 'Date'
                  ].map(item => (
                    <th key={item} style={cellStyle}>{item}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map(payment => (
                  <tr key={payment.payment_id}>
                    <td style={cellStyle}>{payment.payment_id}</td>
                    <td style={cellStyle}>{payment.booking_id}</td>
                    <td style={cellStyle}>{payment.customer_name}</td>
                    <td style={cellStyle}>{payment.customer_email}</td>
                    <td style={cellStyle}>{payment.event_name}</td>
                    <td style={cellStyle}>₹{payment.amount}</td>
                    <td style={cellStyle}>{payment.payment_method || '-'}</td>
                    <td style={cellStyle}>
                      {payment.transaction_id || 'Not available'}
                    </td>
                    <td style={{ ...cellStyle, ...statusStyle(payment.payment_status) }}>
                      {payment.payment_status}
                    </td>
                    <td style={cellStyle}>{formatDateTime(payment.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginTop: '24px'
        }}>
          
<button
  style={buttonStyle}
  type="button"
  onClick={() => {
    setMessage('');
    setError('');
    loadDashboard();
  }}
  disabled={loading}
>
  {loading ? 'Refreshing...' : 'Refresh Data'}
</button>


          <button
            style={{ ...buttonStyle, background: '#555' }}
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
