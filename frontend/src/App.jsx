
import './App.css';

import { useEffect, useState } from 'react';

import Register from './components/Register';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import Booking from './components/Booking';
import ResetPassword from './components/ResetPassword';
import Dashboard from './components/Dashboard';

function App() {
  const [searchName, setSearchName] = useState('');
  const [searchVenue, setSearchVenue] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [showAdmin, setShowAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);

  const loadEvents = async () => {
    try {
      setLoadingEvents(true);

      const response = await fetch('http://127.0.0.1:8000/events/');

      if (!response.ok) {
        throw new Error('Could not load events');
      }

      const data = await response.json();
      setEvents(data);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const filteredEvents = events.filter((event) => {
    const nameMatch = (event.event_name || '')
      .toLowerCase()
      .includes(searchName.toLowerCase());

    const venueName =
      event.venue_name || event.venue?.venue_name || '';

    const venueMatch = venueName
      .toLowerCase()
      .includes(searchVenue.toLowerCase());

    const price = Number(event.ticket_price);

    const minMatch =
      minPrice === '' || price >= Number(minPrice);

    const maxMatch =
      maxPrice === '' || price <= Number(maxPrice);

    return nameMatch && venueMatch && minMatch && maxMatch;
  });

  const handleLogin = async () => {
    try {
      const token = localStorage.getItem('access_token');

      if (!token) {
        setShowLogin(true);
        return;
      }

      const response = await fetch('http://127.0.0.1:8000/users/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        setShowLogin(true);
        return;
      }

      const user = await response.json();

      setShowLogin(false);

      if (user.role === 'admin') {
        setShowAdmin(true);
      } else {
        setShowDashboard(true);
      }
    } catch (error) {
      console.error('Login navigation error:', error);
      setShowLogin(true);
    }
  };

  // Password reset page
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

  // Registration page
  if (showRegister) {
    return (
      <Register
        onLoginClick={() => {
          setShowRegister(false);
          setShowLogin(true);
        }}
      />
    );
  }

  // Login page
  if (showLogin) {
    return (
      <Login
        onLogin={handleLogin}
        onRegisterClick={() => {
          setShowLogin(false);
          setShowRegister(true);
        }}
      />
    );
  }

  // Admin dashboard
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

  // Customer dashboard
  if (showDashboard) {
    return (
      <Dashboard
        onLogout={() => setShowDashboard(false)}
        onBackToEvents={() => {
          setShowDashboard(false);
          setSelectedEvent(null);
          loadEvents();
        }}
      />
    );
  }

  // Booking page
  if (selectedEvent) {
    return (
      <Booking
        event={selectedEvent}
        onBack={() => setSelectedEvent(null)}
      />
    );
  }

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <a href="/" className="logo">
          Event<span>ify</span>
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

      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">
          <span className="eyebrow">
            EXPERIENCES THAT MATTER
          </span>

          <h1>
            Discover Events.
            <br />
            <span>Make Memories.</span>
          </h1>

          <p>
            Find amazing events, book your tickets and create
            unforgettable memories with Eventify.
          </p>

          <a href="#events" className="explore-btn">
            Explore Events →
          </a>
        </div>

        <div className="hero-note">
          Discover <span>•</span> Book <span>•</span> Experience
        </div>
      </section>

      {/* Events Section */}
      <section className="events-section" id="events">

        <div className="section-heading">
          <div>
            <span className="eyebrow">WHAT'S HAPPENING</span>
            <h2>Popular Events</h2>
          </div>

          <a href="#events" className="view-all">
            Explore All Events →
          </a>
        </div>

        {/* Search and Filters */}
        <div className="event-filters">
          <input
            type="text"
            placeholder="Search event name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Search venue..."
            value={searchVenue}
            onChange={(e) => setSearchVenue(e.target.value)}
          />

          <input
            type="number"
            placeholder="Min Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            placeholder="Max Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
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

        {loadingEvents ? (
          <p>Loading events...</p>
        ) : filteredEvents.length === 0 ? (
          <p>No events found. Try another search.</p>
        ) : (
          <div className="event-grid">
            {filteredEvents.map((event) => (
              <div className="event-card" key={event.event_id}>

                <div className="event-image">
                  <img
                    src={
                      event.image_url ||
                      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800'
                    }
                    alt={event.event_name}
                  />

                  <span className="category">
                    EVENT
                  </span>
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
                    {event.venue_name ||
                      event.venue?.venue_name ||
                      'Event Venue'}
                  </p>

                  <div className="event-bottom">

                    <div>
                      <small>Ticket Price</small>
                      <strong>₹{event.ticket_price}</strong>
                      <small>
                        {event.available_tickets} tickets left
                      </small>
                    </div>

                    <button
                      disabled={
                        event.available_tickets <= 0 ||
                        new Date(
                          event.event_date + 'T' +
                          (event.event_time || '00:00:00')
                        ) <= new Date()
                      }
                      onClick={() => {
                        if (!localStorage.getItem('access_token')) {
                          setShowLogin(true);
                        } else {
                          setSelectedEvent(event);
                        }
                      }}
                    >
                      {event.available_tickets <= 0
                        ? 'Sold Out'
                        : 'Book Now'}
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <span className="eyebrow">ABOUT EVENTIFY</span>

        <h2>Making Every Moment Special</h2>

        <p>
          Eventify makes discovering and booking events simple.
          Find your favourite experiences and book your tickets
          in just a few clicks.
        </p>
      </section>

      {/* Footer */}
      <footer>
        <div className="logo">
          Event<span>ify</span>
        </div>

        <p>
          © 2026 Eventify. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default App;
