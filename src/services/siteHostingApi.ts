export const TENANT_API_BASE =
  process.env.REACT_APP_API_URL ||
  (process.env.REACT_APP_ENV === 'local'
    ? 'http://localhost:4000'
    : 'https://api-admindev.actecal.com');

export interface HostingPlan {
  id: 'starter' | 'growth' | 'pro';
  name: string;
  priceInr: number;
  monthlyViewLimit: number;
  description: string;
}

export interface HostedSite {
  id: number;
  workspace_code: string;
  site_slug: string;
  site_name: string;
  domain: string;
  workspace_domain_id: number | null;
  hosting_plan: 'starter' | 'growth' | 'pro';
  monthly_view_limit: number;
  views_this_month: number;
  usage_pct: number;
  upgrade_recommended: boolean;
  limit_reached: boolean;
  billing_period: string;
  status: string;
  published_at: string | null;
}

export interface WorkspaceCompany {
  id: number;
  code: string;
  company_name?: string;
  email?: string;
  phone?: string;
}

export interface DomainSearchResult {
  domain: string;
  tld: string;
  available: boolean;
  availability: string;
  registrar?: string;
  price: null | {
    baseInr: number;
    gstInr: number;
    gstPct: number;
    totalInr: number;
    currency: string;
  };
}

async function apiJson<T>(path: string, opts: RequestInit = {}, token?: string | null): Promise<T> {
  const res = await fetch(`${TENANT_API_BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body?.success === false) {
    throw new Error(body?.error || body?.message || `Request failed (${res.status})`);
  }
  return (body?.data ?? body) as T;
}

export async function fetchHostingPlans(): Promise<HostingPlan[]> {
  return apiJson<HostingPlan[]>('/api/sites/plans', { method: 'GET' });
}

export async function fetchCallerWorkspace(email: string | undefined, token: string): Promise<WorkspaceCompany | null> {
  const res = await fetch(`${TENANT_API_BASE}/admin/auth/me`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ email: email || '' }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body?.user?.code) return null;
  return body.user as WorkspaceCompany;
}

export async function listWorkspaceSites(code: string, token: string): Promise<HostedSite[]> {
  return apiJson<HostedSite[]>(`/api/sites/${encodeURIComponent(code)}`, { method: 'GET' }, token);
}

export async function searchBuyableDomains(code: string, query: string, token: string): Promise<{ results: DomainSearchResult[] }> {
  return apiJson<{ results: DomainSearchResult[] }>(
    `/api/workspace-domains/${encodeURIComponent(code)}/search?q=${encodeURIComponent(query)}`,
    { method: 'GET' },
    token,
  );
}

export async function publishAndCheckout(
  code: string,
  payload: Record<string, any>,
  token: string,
): Promise<{
  site: HostedSite;
  domain: any;
  totalAmountInr: number;
  payment_url: string;
  form_data: Record<string, string | number>;
}> {
  return apiJson(
    `/api/sites/${encodeURIComponent(code)}/publish`,
    { method: 'POST', body: JSON.stringify(payload) },
    token,
  );
}

export async function upgradeSitePlanCheckout(
  code: string,
  siteId: number,
  planId: string,
  token: string,
): Promise<{
  payment_url: string;
  form_data: Record<string, string | number>;
}> {
  return apiJson(
    `/api/sites/${encodeURIComponent(code)}/${siteId}/upgrade`,
    {
      method: 'POST',
      body: JSON.stringify({ planId, return_origin: window.location.origin }),
    },
    token,
  );
}

export async function verifyExistingDomain(code: string, domainId: number, token: string): Promise<any> {
  return apiJson(
    `/api/workspace-domains/${encodeURIComponent(code)}/${domainId}/verify`,
    { method: 'POST', body: JSON.stringify({}) },
    token,
  );
}

export function submitPayuForm(paymentUrl: string, formData: Record<string, string | number>): void {
  const form = document.createElement('form');
  form.action = paymentUrl;
  form.method = 'POST';
  form.style.display = 'none';
  Object.entries(formData).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = String(val);
      form.appendChild(input);
    }
  });
  document.body.appendChild(form);
  form.submit();
}
