import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { completeSocialCallback } from '../utils/cognitoSocial';
import '../styles/Auth.css';

export const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const err = searchParams.get('error');
    const errDesc = searchParams.get('error_description');
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (err) {
      setError(errDesc || err || 'Social sign-in was cancelled.');
      return;
    }

    if (!code || !state) {
      setError('Missing authorization details. Please try signing in again.');
      return;
    }

    completeSocialCallback(code, state)
      .then(async ({ nextPath }) => {
        await refreshUser();
        if (active) navigate(nextPath || '/', { replace: true });
      })
      .catch((e: any) => {
        if (active) setError(e?.message || 'Social authentication failed.');
      });

    return () => {
      active = false;
    };
  }, [searchParams, navigate, refreshUser]);

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          maxWidth: 420,
          width: '100%',
          background: '#fff',
          borderRadius: 16,
          padding: 28,
          border: '1px solid #e2e8f0',
          boxShadow: '0 12px 32px rgba(15,23,42,0.08)',
          textAlign: 'center',
        }}
      >
        {error ? (
          <>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>
              Sign-In Could Not Complete
            </h2>
            <p style={{ fontSize: 14, color: '#475569', marginBottom: 16 }}>{error}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <Link to="/get-started" className="al-primary-btn" style={{ textDecoration: 'none', padding: '10px 16px', width: 'auto' }}>
                Back to Get Started
              </Link>
              <Link to="/login" className="al-social-btn" style={{ textDecoration: 'none', padding: '10px 16px' }}>
                Back to Login
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="al-spinner" style={{ margin: '0 auto 14px', borderColor: '#cbd5e1', borderTopColor: '#2563eb', width: 28, height: 28 }} />
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
              Completing sign-in...
            </h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: 0 }}>
              Verifying your account with Actecal SSO.
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;
