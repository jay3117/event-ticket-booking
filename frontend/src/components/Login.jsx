
import { useState } from 'react';

function Login({ onLogin }) {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };



  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage('Logging in...');

  try {
    const response = await fetch(
      'http://127.0.0.1:8000/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || 'Login failed');
    }

    localStorage.setItem('access_token', data.access_token);
    onLogin();

  } catch (error) {
    setMessage(error.message);
  }
};


  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setMessage('Sending reset link...');
try {
  const response = await fetch(
    `http://127.0.0.1:8000/auth/forgot-password?email=${encodeURIComponent(resetEmail)}`,
    {
      method: 'POST'
    }
  );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Could not send reset link.');
      }
      console.log('Forgot password response:', data);
      setMessage('Password reset link sent! Check your email.');
      setShowForgotPassword(false);

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="auth-container">
      <form
        className="auth-form"
        onSubmit={showForgotPassword ? handleForgotPassword : handleSubmit}
      >
        <h2>Welcome Back!</h2>
        <p>Login to continue your Eventify experience.</p>

        {showForgotPassword ? (
          <>
            <h3>Forgot Password?</h3>

            <input
              type="email"
              placeholder="Enter your email address"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              required
            />

            <button type="submit">Send Reset Link</button>

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(false);
                setMessage('');
              }}
            >
              Back to Login
            </button>
          </>
        ) : (
          <>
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

            <button type="submit">Login</button>

            <button
              type="button"
              onClick={() => {
                setShowForgotPassword(true);
                setResetEmail(formData.email);
                setMessage('');
              }}
            >
              Forgot Password?
            </button>
          </>
        )}

        {message && <p>{message}</p>}
      </form>
    </div>
  );
}

export default Login;
