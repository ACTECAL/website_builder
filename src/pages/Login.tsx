import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';
import { SocialButtons } from '../components/SocialButtons';
import { GoogleOneTap } from '../components/GoogleOneTap';
import {
  Eye, EyeOff, Shield, Zap, Link2,
  CheckCircle2, ArrowRight
} from 'lucide-react';

export const Login: React.FC = () => {
  const navigate     = useNavigate();
  const { signIn, completeNewPassword } = useAuth();

  const [email,        setEmail]        = useState('');
  const [password,     setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error,        setError]        = useState<string | null>(null);
  // Accounts created during onboarding start with a temporary password, so the first sign-in
  // must set a new one (Cognito CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED).
  const [step,            setStep]            = useState<'signIn' | 'newPassword'>('signIn');
  const [newPassword,     setNewPassword]     = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  /* ── email login ── */
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await signIn(email.trim(), password);
      if (res?.isSignedIn) {
        navigate('/');
        return;
      }
      if (res?.nextStep?.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
        setStep('newPassword');
        return;
      }
      setError('Your account needs an extra verification step. Please contact sales@actecal.com.');
    } catch (err: any) {
      if (err.name === 'UserNotFoundException') {
        setError('User not found. Please check your email.');
      } else if (err.name === 'NotAuthorizedException') {
        setError('Incorrect password. Please try again.');
      } else if (err.name === 'UserNotConfirmedException') {
        setError('Please confirm your email address first.');
      } else {
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── first sign-in: replace the temporary password ── */
  const onSubmitNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('Use at least 8 characters for your new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await completeNewPassword(newPassword);
      if (res?.isSignedIn) {
        navigate('/');
      } else {
        setError('We could not finish signing you in. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'We could not set your new password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /* ── sidebar features ── */
  const features = [
    { icon: <Shield size={20} />,   iconBg: '#f0fdf4', iconColor: '#16a34a', text: 'Enterprise-Grade Security' },
    { icon: <Zap    size={20} />,   iconBg: '#eff6ff', iconColor: '#2563eb', text: 'Ultra-Fast Cloud Infrastructure' },
    { icon: <Link2  size={20} />,   iconBg: '#faf5ff', iconColor: '#7c3aed', text: 'Integrated App Ecosystem' },
  ];

  return (
    <div className="al-page">

      {/* ══ LEFT SIDEBAR ════════════════════════════════ */}
      <aside className="al-sidebar">
        {/* subtle grid texture */}
        <div className="al-sidebar-grid" />

        <div className="al-sidebar-content">
          {/* Logo */}
          <div className="al-logo">
            <div className="al-logo-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L4 14h8l-1 8 9-12h-8l1-8z" fill="white" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="al-logo-name">Actecal</span>
          </div>

          {/* Badge */}
          <div className="al-badge">
            <CheckCircle2 size={13} />
            <span>Actecal AI-First Cloud Platform</span>
          </div>

          {/* Headline */}
          <h2 className="al-sidebar-title">
            AI-first business management,{' '}
            <span className="al-sidebar-title-blue">simplified.</span>
          </h2>

          <p className="al-sidebar-desc">
            One platform for operations, healthcare, finance and exams—with practical AI inside the workflows where your team needs it.
          </p>

          {/* Feature cards */}
          <div className="al-feature-list">
            {features.map(f => (
              <div key={f.text} className="al-feature-item">
                <div className="al-feature-icon" style={{ background: f.iconBg, color: f.iconColor }}>
                  {f.icon}
                </div>
                <span className="al-feature-text">{f.text}</span>
              </div>
            ))}
          </div>

          {/* Trusted by */}
          <div className="al-trusted">
            <p className="al-trusted-lbl">Trusted by institutions and businesses</p>
            <div className="al-trusted-logos">
              {['G. B. Pant University', 'ValuEnable', 'Arohana', 'Garment Centre'].map(n => (
                <span key={n} className="al-trusted-logo">{n}</span>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* ══ RIGHT FORM ══════════════════════════════════ */}
      <main className="al-form-side">
        <div className="al-form-box">

          {/* Header */}
          <div className="al-form-header">
            <h1 className="al-title">{step === 'newPassword' ? 'Set a new password' : 'Welcome back'}</h1>
            <p className="al-subtitle">
              {step === 'newPassword'
                ? 'Your account was created with a temporary password. Choose a new one to continue.'
                : 'Enter your credentials to access your account'}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="al-error" role="alert">{error}</div>
          )}

          {step === 'newPassword' && (
            <form onSubmit={onSubmitNewPassword} className="al-form" noValidate>
              <div className="al-field">
                <label className="al-label" htmlFor="new-password">New password</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  className="al-input"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <div className="al-field">
                <label className="al-label" htmlFor="confirm-password">Confirm new password</label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  className="al-input"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="al-primary-btn" disabled={isSubmitting}>
                {isSubmitting
                  ? <><span className="al-spinner" /> Saving…</>
                  : <>Save password and sign in <ArrowRight size={15} /></>
                }
              </button>
            </form>
          )}

          {/* Email / password form */}
          {step === 'signIn' && (
          <form onSubmit={onSubmit} className="al-form" noValidate>
            <div className="al-field">
              <label className="al-label" htmlFor="email">Email address</label>
              <input
                id="email" type="email" required
                className="al-input"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="al-field">
              <div className="al-label-row">
                <label className="al-label" htmlFor="password">Password</label>
                <Link to="/contact?interest=other" className="al-forgot">Forgot password?</Link>
              </div>
              <div className="al-input-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  className="al-input al-input-pw"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="al-pw-toggle"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="al-primary-btn" disabled={isSubmitting}>
              {isSubmitting
                ? <><span className="al-spinner" /> Logging in…</>
                : <>Login <ArrowRight size={15} /></>
              }
            </button>
          </form>
          )}

          {/* Divider */}
          <div className="al-divider"><span>or continue with</span></div>

          {/* In-page Google One Tap + Social buttons */}
          <GoogleOneTap nextPath="/" disabled={isSubmitting} onError={(msg) => setError(msg)} />
          <SocialButtons nextPath="/" disabled={isSubmitting} onError={(msg) => setError(msg)} />

          {/* Switch to signup */}
          <p className="al-switch">
            New to Actecal?{' '}
            <Link to="/get-started" className="al-switch-link">Create your workspace</Link>
          </p>

        </div>
      </main>
    </div>
  );
};

export default Login;