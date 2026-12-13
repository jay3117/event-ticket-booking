
import './App.css';
import Register from './components/Register';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import Booking from './components/Booking';
import ResetPassword from './components/ResetPassword';
import Dashboard from './components/Dashboard';
import { useEffect, useState } from 'react';

function App() {
  const [searchName, setSearchName] = useState('');
  const [searchVenue, setSearchVenue] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [showAdmin, setShowAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  // Filter events
  const filteredEvents = events.filter(event => {
    const matchesName = (event.event_name || '')
      .toLowerCase()
      .includes(searchName.toLowerCase());

    const matchesVenue = (event.venue_name || '')
      .toLowerCase()
      .includes(searchVenue.toLowerCase());

    const matchesMin =
      minPrice === '' || Number(event.ticket_price) >= Number(minPrice);

    const matchesMax =
      maxPrice === '' || Number(event.ticket_price) <= Number(maxPrice);

    return matchesName && matchesVenue && matchesMin && matchesMax;
  });

  // Load events from backend
  const loadEvents = () => {
    setLoadingEvents(true);

    fetch('http://127.0.0.1:8000/events/')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load events');
        }
        return response.json();
      })
      .then(data => {
        setEvents(data);
      })
      .catch(error => {
        console.error('Error loading events:', error);
      })
      .finally(() => {
        setLoadingEvents(false);
      });
  };

  useEffect(() => {
    loadEvents();
  }, []);

  if (window.location.pathname === '/reset-password') {
    return (
      <ResetPassword
        onLoginClick={() => {
          window.history.replaceState({}, '', '/');
          setShowLogin(true);
        }}
      />
    );
  }

  if (showRegister) {
    return <Register />;
  }

  if (showLogin) {
    return (
      <Login
        onLogin={async () => {
          setShowLogin(false);

          const token = localStorage.getItem('access_token');

          const response = await fetch(
            'http://127.0.0.1:8000/users/me',
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (!response.ok) {
            throw new Error('Could not verify user account.');
          }

          const user = await response.json();

          if (user.role === 'admin') {
            setShowAdmin(true);
          } else {
            setShowDashboard(true);
          }
        }}
      />
    );
  }

  if (showAdmin) {
    return (
      <AdminDashboard
        onLogout={() => {
          localStorage.removeItem('access_token');
          setShowAdmin(false);
        }}
      />
    );
  }

  if (showDashboard) {
    return (
      <Dashboard
        onLogout={() => setShowDashboard(false)}
      />
    );
  }

  if (selectedEvent) {
    return (
      <Booking
        event={selectedEvent}
        onBack={() => {
          setSelectedEvent(null);
          loadEvents();
        }}
      />
    );
  }

  return (
    <div className="website">
      <nav className="navbar">
        <a className="logo" href="/">
          Event<span>ify.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <button
            className="login-btn"
            onClick={() => setShowLogin(true)}
          >
            Login
          </button>

          <button
            className="signup-btn"
            onClick={() => setShowRegister(true)}
          >
            Sign Up
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              YOUR NEXT EXPERIENCE STARTS HERE
            </span>

            <h1>
              Discover Events.<br />
              <span>Make Memories.</span>
            </h1>

            <p>
              Find amazing concerts, festivals and experiences.
              Book your tickets and make every moment unforgettable.
            </p>

            <a href="#events" className="explore-btn">
              Explore Events <span>→</span>
            </a>
          </div>

          <div className="hero-note">
            <span>✦</span> Unforgettable experiences await
          </div>
        </section>

        <section className="events-section" id="events">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DON'T MISS OUT</span>
              <h2>Popular Events</h2>
            </div>

            <a href="#events" className="view-all">
              View all events →
            </a>
          </div>

          {/* Event Search and Filters */}
          <div className="event-filters">
            <input
              type="text"
              placeholder="Search event name..."
              value={searchName}
              onChange={e => setSearchName(e.target.value)}
            />

            <input
              type="text"
              placeholder="Search venue..."
              value={searchVenue}
              onChange={e => setSearchVenue(e.target.value)}
            />

            <input
              type="number"
              min="0"
              placeholder="Minimum price"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
            />

            <input
              type="number"
              min="0"
              placeholder="Maximum price"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
            />

            <button
              onClick={() => {
                setSearchName('');
                setSearchVenue('');
                setMinPrice('');
                setMaxPrice('');
              }}
            >
              Clear Filters
            </button>
          </div>

          {loadingEvents && <p>Loading events...</p>}

          {!loadingEvents && filteredEvents.length === 0 && (
            <p>No matching events found. Try different filters.</p>
          )}

          <div className="event-grid">
            {filteredEvents.map(event => {
              const eventStarted =
                new Date(
                  `${event.event_date}T${event.event_time || '23:59:59'}`
                ) <= new Date();

              const soldOut = event.available_tickets <= 0;

              return (
                <article className="event-card" key={event.event_id}>
                  <div className="event-image">
                    <img
                      src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900"
                      alt={event.event_name}
                    />

                    <span className="category">LIVE EVENT</span>
                  </div>

                  <div className="event-info">
                    <span className="event-date">
                      {new Date(
                        event.event_date + 'T00:00:00'
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>

                    <h3>{event.event_name}</h3>

                    <p>
                      📍 {event.venue_name || `Venue ID: ${event.venue_id}`}
                    </p>

                    {event.description && (
                      <p>{event.description}</p>
                    )}

                    <div className="event-bottom">
                      <div>
                        <small>Starting from</small>
                        <strong>₹{event.ticket_price}</strong>
                      </div>

                      <button
                        disabled={soldOut || eventStarted}
                        onClick={() => setSelectedEvent(event)}
                      >
                        {soldOut
                          ? 'Sold Out'
                          : eventStarted
                            ? 'Event Started'
                            : 'Book Now →'}
                      </button>
                    </div>

                    <small>
                      {event.available_tickets} tickets available
                    </small>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="about-section" id="about">
          <h2>Every Event. One Destination.</h2>
          <p>Your moments deserve a memorable experience.</p>
        </section>
      </main>

      <footer>
        <a className="logo" href="/">
          Event<span>ify.</span>
        </a>

        <p>© 2026 Eventify. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
