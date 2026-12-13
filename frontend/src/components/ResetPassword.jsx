import { useState } from 'react';

function ResetPassword({ onLoginClick }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResetSuccess(false);

    if (password !== confirmPassword) {
      setMessage('Passwords do not match!');
      return;
    }

    const token = new URLSearchParams(window.location.search).get('token');

    if (!token) {
      setMessage('Invalid or missing reset token.');
      return;
    }

    try {
      const response = await fetch(
        'http://127.0.0.1:8000/auth/reset-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            token: token,
            new_password: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Password reset failed.'
        );
      }

      setMessage('Password reset successful! You can now login.');
      setResetSuccess(true);
      setPassword('');
      setConfirmPassword('');

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Reset Password</h1>
        <p>Create your new password.</p>

        {!resetSuccess && (
          <>
            <input
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button type="submit">Reset Password</button>
          </>
        )}

        {message && <p>{message}</p>}

        {resetSuccess && (
          <button type="button" onClick={onLoginClick}>
            Login
          </button>
        )}
      </form>
    </div>
  );
}

export default ResetPassword;