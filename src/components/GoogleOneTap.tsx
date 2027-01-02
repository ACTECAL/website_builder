import React, { useEffect, useRef } from 'react';
import { decodeJwtPayload, getSocialSession, startSocialSignIn } from '../utils/cognitoSocial';

const GOOGLE_CLIENT_ID =
  process.env.REACT_APP_GOOGLE_CLIENT_ID ||
  '154780801149-t83s08o467840qsnteh3fhfgmj9do3s7.apps.googleusercontent.com';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: Record<string, any>) => void;
          prompt: (cb?: (notification: any) => void) => void;
          renderButton: (parent: HTMLElement, options: Record<string, any>) => void;
          cancel: () => void;
        };
      };
    };
  }
}

interface GoogleOneTapProps {
  nextPath?: string;
  disabled?: boolean;
  showButton?: boolean;
  onError?: (msg: string) => void;
}

/**
 * Fires Google One Tap's floating "Continue as <Gmail>" prompt (and optionally renders
 * Google's personalized pill button). Clicking confirms in 1 tap and forwards `login_hint`
 * to Cognito so already-logged-in Gmail users sign in seamlessly.
 */
export const GoogleOneTap: React.FC<GoogleOneTapProps> = ({
  nextPath = '/',
  disabled = false,
  showButton = true,
  onError,
}) => {
  const btnContainerRef = useRef<HTMLDivElement | null>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (disabled || typeof window === 'undefined' || !GOOGLE_CLIENT_ID) return undefined;
    if (getSocialSession()) return undefined;

    let cancelled = false;
    const initGis = () => {
      if (cancelled || !window.google?.accounts?.id) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          auto_select: false,
          cancel_on_tap_outside: true,
          itp_support: true,
          use_fedcm_for_prompt: true,
          callback: async (response: { credential?: string }) => {
            try {
              const claims = response?.credential ? decodeJwtPayload(response.credential) : null;
              const emailHint = claims?.email ? String(claims.email) : undefined;
              await startSocialSignIn('Google', nextPath, emailHint);
            } catch (err: any) {
              if (onErrorRef.current) onErrorRef.current(err?.message || 'Could not start Google sign-in.');
            }
          },
        });
        if (showButton && btnContainerRef.current) {
          btnContainerRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(btnContainerRef.current, {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            width: Math.min(380, Math.max(280, btnContainerRef.current.clientWidth || 360)),
          });
        }
        window.google.accounts.id.prompt();
      } catch (_) {}
    };

    if (window.google?.accounts?.id) {
      initGis();
    } else {
      const existing = document.getElementById('google-gsi-client');
      if (existing) {
        existing.addEventListener('load', initGis);
      } else {
        const script = document.createElement('script');
        script.id = 'google-gsi-client';
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = initGis;
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      try {
        window.google?.accounts?.id?.cancel();
      } catch (_) {}
    };
  }, [disabled, nextPath, showButton]);

  if (!showButton) return null;

  return (
    <div
      ref={btnContainerRef}
      style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, minHeight: 40 }}
    />
  );
};
