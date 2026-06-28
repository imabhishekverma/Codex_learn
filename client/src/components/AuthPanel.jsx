import { useState } from 'react';
import { getPasswordStatus } from '../../../shared/passwordRules.js';

export default function AuthPanel({ mode, busy, onModeChange, onSubmit, onClose }) {
  const [values, setValues] = useState({
    username: '',
    email: '',
    password: ''
  });

  function update(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit(values);
  }

  const isRegister = mode === 'register';
  const passwordStatus = getPasswordStatus(values.password);
  const showPasswordFeedback = isRegister && values.password.length > 0;
  const canSubmit = !busy && (!isRegister || passwordStatus.valid);

  return (
    <section className="panel auth-panel" aria-label="Account form">
      <div className="panel-heading">
        <h2>{isRegister ? 'Create Account' : 'Login'}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Close account form">x</button>
      </div>

      <div className="mode-tabs">
        <button className={!isRegister ? 'active' : ''} onClick={() => onModeChange('login')}>
          Login
        </button>
        <button className={isRegister ? 'active' : ''} onClick={() => onModeChange('register')}>
          Register
        </button>
      </div>

      <form onSubmit={submit} className="form-stack">
        {isRegister && (
          <label>
            Username
            <input
              name="username"
              minLength="3"
              maxLength="50"
              value={values.username}
              onChange={update}
              placeholder="playerone"
              required
            />
          </label>
        )}

        <label>
          Email
          <input
            name="email"
            type="email"
            value={values.email}
            onChange={update}
            placeholder="you@example.com"
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            minLength={isRegister ? '8' : '1'}
            value={values.password}
            onChange={update}
            placeholder={isRegister ? 'Strong password' : 'Your password'}
            aria-invalid={showPasswordFeedback && !passwordStatus.valid}
            aria-describedby={isRegister ? 'password-feedback' : undefined}
            required
          />
        </label>

        {isRegister && (
          <div className="password-feedback" id="password-feedback" aria-live="polite">
            <div className="strength-header">
              <span>Password strength</span>
              <strong className={passwordStatus.valid ? 'strength-good' : 'strength-warning'}>
                {passwordStatus.label}
              </strong>
            </div>
            <div className="strength-meter" aria-hidden="true">
              <span style={{ width: `${(passwordStatus.passed / passwordStatus.total) * 100}%` }} />
            </div>
            <ul className="requirement-list">
              {passwordStatus.checks.map((check) => (
                <li key={check.id} className={check.valid ? 'valid' : 'invalid'}>
                  <span aria-hidden="true">{check.valid ? 'OK' : '!'}</span>
                  {check.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        <button className="dark-button" disabled={!canSubmit}>
          {busy ? 'Working...' : isRegister ? 'Create account' : 'Login'}
        </button>
      </form>
    </section>
  );
}
