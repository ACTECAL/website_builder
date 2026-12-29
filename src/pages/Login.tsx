import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Auth.css';
import { SocialButtons } from '../components/SocialButtons';
import { GoogleOneTap } from '../components/GoogleOneTap';
import { Eye, EyeOff, ShieldCheck, Lock, Fingerprint, ArrowRight } from 'lucide-react';

const SECURITY_SLIDES = [
  {
    badge: 'MFA & 2FA Ready',
    title: 'MFA for every workspace account',
    desc: 'Protect your ERP, HMS & Exam portals with Cognito Authenticator TOTP 2FA, OAuth 2.0 PKCE, and TLS 1.3 encryption.',
    accent: '#2563eb',
    icon: ShieldCheck,
  },
  {
    badge: '1-Tap Seamless Sign-In',
    title: 'Instant sign-in with Gmail',
    desc: 'Already logged into Google in your browser? Confirm in one tap with Google Identity Services — zero passwords to remember.',
    accent: '#0ea5e9',
    icon: Fingerprint,
  },
  {
    badge: 'Enterprise Isolation',
    title: 'Isolated tenant vaults & RBAC',
    desc: 'Every workspace runs on its own schema with signed role permissions, KMS-backed secrets, and httpOnly token cookies.',
    accent: '#4f46e5',
    icon: Lock,
  },
];

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { signIn, completeNewPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'signIn' | 'newPassword'>('signIn');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SECURITY_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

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

  const activeSlide = SECURITY_SLIDES[slideIdx];
  const SlideIcon = activeSlide.icon;

  return (
    <div className="al-zoho-shell">
      <div className="al-zoho-card">
        {/* ── LEFT PANE: Tidy Sign-in Form ───────────────────────────── */}
        <div className="al-zoho-left">
          <div className="al-zoho-topbar">
            <Link to="/" className="al-logo" style={{ marginBottom: 0, textDecoration: 'none' }}>
              <div className="al-logo-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M13 2L4 14h8l-1 8 9-12h-8l1-8z" fill="white" strokeWidth="1.5" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="al-logo-name">ACTECAL</span>
            </Link>
            <span className="al-zoho-secure-pill">
              <ShieldCheck size={13} /> Verified Cloud Auth
            </span>
          </div>

          <div className="al-zoho-heading">
            <h1>{step === 'newPassword' ? 'Set a new password' : 'Sign in'}</h1>
            <p>
              {step === 'newPassword'
                ? 'Choose a new password for your workspace.'
                : 'to access Actecal Cloud & Workspaces'}
            </p>
          </div>

          {error && (
            <div className="al-error" role="alert" style={{ marginBottom: 14, padding: '10px 12px', fontSize: 13 }}>
              {error}
            </div>
          )}

          {step === 'newPassword' ? (
            <form onSubmit={onSubmitNewPassword} className="al-form" noValidate style={{ gap: 12 }}>
              <div className="al-field">
                <label className="al-label" htmlFor="new-password">New password</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  className="al-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="al-primary-btn" disabled={isSubmitting}>
                {isSubmitting ? <><span className="al-spinner" /> Saving…</> : <>Save &amp; sign in <ArrowRight size={15} /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={onSubmit} className="al-form" noValidate style={{ gap: 12 }}>
              <div className="al-field">
                <input
                  id="email"
                  type="email"
                  required
                  className="al-input al-zoho-input"
                  placeholder="Email address"
                  aria-label="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="al-field">
                <div className="al-input-wrap">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="al-input al-zoho-input al-input-pw"
                    placeholder="Password"
                    aria-label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="al-pw-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div style={{ textAlign: 'right', marginTop: 2 }}>
                  <Link to="/contact?interest=other" className="al-forgot" style={{ fontSize: 12 }}>
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button type="submit" className="al-primary-btn" disabled={isSubmitting} style={{ marginTop: 0, padding: '12px 14px' }}>
                {isSubmitting ? <><span className="al-spinner" /> Signing in…</> : <>Sign in <ArrowRight size={15} /></>}
              </button>
            </form>
          )}

          <div className="al-zoho-social-section">
            <span className="al-zoho-social-label">Sign in using</span>
            <GoogleOneTap nextPath="/" disabled={isSubmitting} showButton={false} onError={(msg) => setError(msg)} />
            <SocialButtons nextPath="/" disabled={isSubmitting} iconOnly onError={(msg) => setError(msg)} />
          </div>

          <p className="al-switch" style={{ textAlign: 'left', marginTop: 14, fontSize: 13 }}>
            Don&apos;t have an Actecal account?{' '}
            <Link to="/get-started" className="al-switch-link">Sign up now</Link>
          </p>
        </div>

        {/* ── RIGHT PANE: Zoho-style Security Spotlight Carousel ─────── */}
        <div className="al-zoho-right">
          <div className="al-zoho-illus">
            <div className="al-zoho-orbit">
              <div className="al-zoho-shield-ring" style={{ borderColor: `${activeSlide.accent}33` }}>
                <div className="al-zoho-shield-core" style={{ background: activeSlide.accent }}>
                  <SlideIcon size={34} color="#ffffff" />
                </div>
              </div>
              <span className="al-zoho-float-badge al-fb-g">G</span>
              <span className="al-zoho-float-badge al-fb-in">in</span>
              <span className="al-zoho-float-badge al-fb-2fa">2FA</span>
            </div>
          </div>

          <span className="al-zoho-slide-pill" style={{ color: activeSlide.accent, background: `${activeSlide.accent}14` }}>
            {activeSlide.badge}
          </span>
          <h2 className="al-zoho-right-title">{activeSlide.title}</h2>
          <p className="al-zoho-right-desc">{activeSlide.desc}</p>

          <div className="al-zoho-dots" role="tablist" aria-label="Security highlights">
            {SECURITY_SLIDES.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                aria-label={s.badge}
                onClick={() => setSlideIdx(idx)}
                className={`al-zoho-dot${idx === slideIdx ? ' active' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
