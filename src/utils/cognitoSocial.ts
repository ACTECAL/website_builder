import awsmobile from '../aws-exports';

export type SocialProvider = 'Google' | 'Facebook' | 'GitHub' | 'LinkedIn';

export interface SocialSession {
  accessToken: string;
  idToken: string;
  refreshToken?: string;
  email: string;
  emailVerified: boolean;
  name: string;
  provider: string;
  cognitoUsername: string;
  sub: string;
  expiresAt: number;
}

const SESSION_KEY = 'actecal_social_session';
const PKCE_STATE_PREFIX = 'actecal_pkce_';

export function getCognitoClientId(): string {
  if (typeof window !== 'undefined' && window.location.hostname === 'erp.actecal.com') {
    return process.env.REACT_APP_COGNITO_WEB_CLIENT_ID || '11lo2o2ck4lq8fp3j9rsb32duf';
  }
  return awsmobile.aws_user_pools_web_client_id || '12g7c0ct9vfh9uhkjuifv31c25';
}

export function getCognitoDomain(): string {
  if (process.env.REACT_APP_COGNITO_DOMAIN) {
    return process.env.REACT_APP_COGNITO_DOMAIN.replace(/\/+$/, '');
  }
  if (
    awsmobile.aws_user_pools_id === 'ap-south-1_sVK3bMhED' ||
    (typeof window !== 'undefined' && window.location.hostname === 'erp.actecal.com')
  ) {
    return 'https://sso.actecal.com';
  }
  return 'https://sso-dev.actecal.com';
}

export function getSocialRedirectUri(): string {
  if (typeof window === 'undefined') return 'https://erp-dev.actecal.com/auth/callback';
  return `${window.location.origin}/auth/callback`;
}

function base64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function generatePkce(): Promise<{ verifier: string; challenge: string }> {
  const random = new Uint8Array(32);
  crypto.getRandomValues(random);
  const verifier = base64Url(random);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64Url(new Uint8Array(digest));
  return { verifier, challenge };
}

export function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const part = String(token || '').split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${('00' + c.charCodeAt(0).toString(16)).slice(-2)}`)
        .join(''),
    );
    return JSON.parse(json);
  } catch (_) {
    return null;
  }
}

export function getSocialSession(): SocialSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SocialSession;
    if (!parsed?.accessToken || !parsed?.email) return null;
    if (parsed.expiresAt && parsed.expiresAt <= Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch (_) {
    return null;
  }
}

export function clearSocialSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (_) {}
}

export async function startSocialSignIn(
  provider: SocialProvider,
  nextPath: string = '/',
  loginHint?: string,
): Promise<void> {
  const stateBytes = new Uint8Array(16);
  crypto.getRandomValues(stateBytes);
  const state = base64Url(stateBytes);
  const { verifier, challenge } = await generatePkce();

  sessionStorage.setItem(
    `${PKCE_STATE_PREFIX}${state}`,
    JSON.stringify({ verifier, nextPath, provider, ts: Date.now() }),
  );

  const authUrl = new URL(`${getCognitoDomain()}/oauth2/authorize`);
  authUrl.searchParams.set('identity_provider', provider);
  authUrl.searchParams.set('client_id', getCognitoClientId());
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'email openid profile');
  authUrl.searchParams.set('redirect_uri', getSocialRedirectUri());
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', challenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  if (loginHint && loginHint.trim()) {
    authUrl.searchParams.set('login_hint', loginHint.trim());
  }

  window.location.href = authUrl.toString();
}

export async function completeSocialCallback(
  code: string,
  state: string,
): Promise<{ nextPath: string; session: SocialSession }> {
  const storageKey = `${PKCE_STATE_PREFIX}${state}`;
  const rawMeta = sessionStorage.getItem(storageKey);
  sessionStorage.removeItem(storageKey);
  if (!rawMeta) {
    throw new Error('Sign-in state expired or invalid. Please try again.');
  }
  const meta = JSON.parse(rawMeta) as { verifier: string; nextPath?: string; provider?: string };

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: getCognitoClientId(),
    code,
    redirect_uri: getSocialRedirectUri(),
    code_verifier: meta.verifier,
  });

  const resp = await fetch(`${getCognitoDomain()}/oauth2/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const tokens = await resp.json().catch(() => ({}));
  if (!resp.ok || !tokens.access_token || !tokens.id_token) {
    throw new Error(tokens.error_description || tokens.error || 'Could not complete social sign-in.');
  }

  const idClaims = decodeJwtPayload(tokens.id_token) || {};
  const accessClaims = decodeJwtPayload(tokens.access_token) || {};
  const cognitoUsername = String(
    idClaims['cognito:username'] || accessClaims.username || idClaims.sub || '',
  );
  const email = String(idClaims.email || '').trim();
  if (!email) {
    throw new Error('Your social account did not provide an email address.');
  }
  const fullName =
    String(
      idClaims.name ||
        [idClaims.given_name, idClaims.family_name].filter(Boolean).join(' ') ||
        email.split('@')[0],
    ).trim();

  const expiresInMs = (Number(tokens.expires_in) || 3600) * 1000;
  const session: SocialSession = {
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    refreshToken: tokens.refresh_token,
    email,
    emailVerified:
      idClaims.email_verified === true ||
      idClaims.email_verified === 'true' ||
      /^(google|facebook|linkedin|github)_/i.test(cognitoUsername),
    name: fullName,
    provider: meta.provider || 'Social',
    cognitoUsername,
    sub: String(idClaims.sub || accessClaims.sub || ''),
    expiresAt: Date.now() + expiresInMs - 15000,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  const safeNext =
    meta.nextPath && meta.nextPath.startsWith('/') && !meta.nextPath.startsWith('//')
      ? meta.nextPath
      : '/';

  return { nextPath: safeNext, session };
}

export function buildCognitoLogoutUrl(): string {
  const url = new URL(`${getCognitoDomain()}/logout`);
  url.searchParams.set('client_id', getCognitoClientId());
  url.searchParams.set('logout_uri', `${window.location.origin}/`);
  return url.toString();
}
