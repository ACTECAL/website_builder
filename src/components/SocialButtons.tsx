import React from 'react';
import { SocialProvider, startSocialSignIn } from '../utils/cognitoSocial';

interface SocialButtonsProps {
  nextPath?: string;
  disabled?: boolean;
  labelPrefix?: string;
  iconOnly?: boolean;
  compactPills?: boolean;
  onError?: (msg: string) => void;
}

const TILE_STYLES: Record<SocialProvider, { bg: string; border: string; text: string }> = {
  Google: { bg: '#ffffff', border: '#dbe3ee', text: '#0f172a' },
  Facebook: { bg: '#1877F2', border: '#1877F2', text: '#ffffff' },
  LinkedIn: { bg: '#0A66C2', border: '#0A66C2', text: '#ffffff' },
  GitHub: { bg: '#181717', border: '#181717', text: '#ffffff' },
};

export const SocialButtons: React.FC<SocialButtonsProps> = ({
  nextPath = '/',
  disabled = false,
  labelPrefix = '',
  iconOnly = true,
  compactPills = false,
  onError,
}) => {
  const handleClick = async (provider: SocialProvider) => {
    try {
      await startSocialSignIn(provider, nextPath);
    } catch (err: any) {
      if (onError) onError(err?.message || `Unable to start ${provider} sign-in.`);
    }
  };

  if (compactPills) {
    const items: Array<{ id: SocialProvider; label: string; iconBg: string }> = [
      { id: 'Google', label: 'Google', iconBg: '#ffffff' },
      { id: 'Facebook', label: 'Facebook', iconBg: '#1877F2' },
      { id: 'LinkedIn', label: 'LinkedIn', iconBg: '#0A66C2' },
      { id: 'GitHub', label: 'GitHub', iconBg: '#181717' },
    ];
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => handleClick(item.id)}
            aria-label={`${labelPrefix || 'Continue with '}${item.id}`}
            style={{
              height: 36,
              padding: '0 10px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#0f172a',
              fontSize: 12.5,
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.65 : 1,
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
            }}
          >
            {item.id === 'Google' && (
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            {item.id === 'Facebook' && (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            )}
            {item.id === 'LinkedIn' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#0A66C2" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            )}
            {item.id === 'GitHub' && (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="#181717" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            )}
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`al-social-grid${iconOnly ? ' al-social-grid-icons' : ''}`}>
      <button
        type="button"
        className={`al-social-btn${iconOnly ? ' al-social-icon-btn al-tile-google' : ''}`}
        style={iconOnly ? { background: TILE_STYLES.Google.bg, borderColor: TILE_STYLES.Google.border } : undefined}
        onClick={() => handleClick('Google')}
        disabled={disabled}
        aria-label={`${labelPrefix || 'Sign in with '}Google`}
        title={`${labelPrefix || 'Sign in with '}Google`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        {!iconOnly && <>{labelPrefix}Google</>}
      </button>

      <button
        type="button"
        className={`al-social-btn${iconOnly ? ' al-social-icon-btn al-tile-facebook' : ''}`}
        style={iconOnly ? { background: TILE_STYLES.Facebook.bg, borderColor: TILE_STYLES.Facebook.border } : undefined}
        onClick={() => handleClick('Facebook')}
        disabled={disabled}
        aria-label={`${labelPrefix || 'Sign in with '}Facebook`}
        title={`${labelPrefix || 'Sign in with '}Facebook`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={iconOnly ? '#ffffff' : '#1877F2'} aria-hidden="true">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
        {!iconOnly && <>{labelPrefix}Facebook</>}
      </button>

      <button
        type="button"
        className={`al-social-btn${iconOnly ? ' al-social-icon-btn al-tile-linkedin' : ''}`}
        style={iconOnly ? { background: TILE_STYLES.LinkedIn.bg, borderColor: TILE_STYLES.LinkedIn.border } : undefined}
        onClick={() => handleClick('LinkedIn')}
        disabled={disabled}
        aria-label={`${labelPrefix || 'Sign in with '}LinkedIn`}
        title={`${labelPrefix || 'Sign in with '}LinkedIn`}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill={iconOnly ? '#ffffff' : '#0A66C2'} aria-hidden="true">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
        {!iconOnly && <>{labelPrefix}LinkedIn</>}
      </button>

      <button
        type="button"
        className={`al-social-btn${iconOnly ? ' al-social-icon-btn al-tile-github' : ''}`}
        style={iconOnly ? { background: TILE_STYLES.GitHub.bg, borderColor: TILE_STYLES.GitHub.border } : undefined}
        onClick={() => handleClick('GitHub')}
        disabled={disabled}
        aria-label={`${labelPrefix || 'Sign in with '}GitHub`}
        title={`${labelPrefix || 'Sign in with '}GitHub`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={iconOnly ? '#ffffff' : '#0f172a'} aria-hidden="true">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
        {!iconOnly && <>{labelPrefix}GitHub</>}
      </button>
    </div>
  );
};
