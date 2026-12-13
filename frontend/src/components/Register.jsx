
import { useState } from 'react';

function Register({ onLoginClick }) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Creating account...');
    setRegistrationSuccess(false);

    try {
      const response = await fetch('http://127.0.0.1:8000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }

      setMessage('Account created successfully! You can now login.');
      setRegistrationSuccess(true);

      setFormData({
        full_name: '',
        email: '',
        password: ''
      });

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <p>Join Eventify and discover amazing events.</p>

        <input
          type="text"
          name="full_name"
          placeholder="Full Name"
          value={formData.full_name}
          onChange={handleChange}
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button type="submit">Create Account</button>

        {message && <p>{message}</p>}

        {registrationSuccess && (
          <button type="button" onClick={onLoginClick}>
            Go to Login
          </button>
        )}
      </form>
    </div>
  );
}

export default Register;
