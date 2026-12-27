import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Rocket, Search, ShieldCheck, Sparkles, AlertTriangle, X, CheckCircle2, ArrowUpRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useBuilder } from './BuilderContext';
import {
  DomainSearchResult,
  HostedSite,
  HostingPlan,
  WorkspaceCompany,
  fetchCallerWorkspace,
  fetchHostingPlans,
  listWorkspaceSites,
  publishAndCheckout,
  searchBuyableDomains,
  submitPayuForm,
  upgradeSitePlanCheckout,
  verifyExistingDomain,
} from '../../services/siteHostingApi';

interface Props {
  open: boolean;
  onClose: () => void;
  paymentBanner?: 'success' | 'failed' | null;
  onSitesLoaded?: (sites: HostedSite[]) => void;
}

const DEFAULT_PLANS: HostingPlan[] = [
  { id: 'starter', name: 'Starter Hosting', priceInr: 49, monthlyViewLimit: 10000, description: '10,000 monthly views · Free SSL & Custom Domain' },
  { id: 'growth', name: 'Growth Hosting', priceInr: 129, monthlyViewLimit: 100000, description: '100,000 monthly views · High-speed CDN · Free SSL' },
  { id: 'pro', name: 'Pro Hosting', priceInr: 299, monthlyViewLimit: 500000, description: '500,000 monthly views · High-traffic businesses' },
];

const formatIn = (n: number) => new Intl.NumberFormat('en-IN').format(n);
const formatInr = (n: number) => `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n)}`;

export const HostWebsiteModal: React.FC<Props> = ({ open, onClose, paymentBanner, onSitesLoaded }) => {
  const { isAuthenticated, userAttributes, getJwtToken } = useAuth();
  const { blocks, themeColor } = useBuilder();

  const [plans, setPlans] = useState<HostingPlan[]>(DEFAULT_PLANS);
  const [workspace, setWorkspace] = useState<WorkspaceCompany | null>(null);
  const [sites, setSites] = useState<HostedSite[]>([]);
  const [loadingInit, setLoadingInit] = useState(false);

  const [siteName, setSiteName] = useState('My Business Website');
  const [siteSlug, setSiteSlug] = useState('');
  const [planId, setPlanId] = useState<'starter' | 'growth' | 'pro'>('starter');
  const [domainMode, setDomainMode] = useState<'subdomain' | 'buy' | 'byod'>('subdomain');

  // Buy new domain state
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<DomainSearchResult[]>([]);
  const [selectedBuyDomain, setSelectedBuyDomain] = useState<DomainSearchResult | null>(null);
  const [buyPrefix, setBuyPrefix] = useState<'www' | '@' | 'shop'>('www');
  const [contact, setContact] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organizationName: '',
    addressLine1: '',
    city: '',
    state: '',
    zipCode: '',
    countryCode: 'IN',
  });

  // Bring your own domain state
  const [byodHost, setByodHost] = useState('');
  const [byodInstructions, setByodInstructions] = useState<any>(null);
  const [verifyingId, setVerifyingId] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [upgradingId, setUpgradingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setLoadingInit(true);
      setError(null);
      try {
        const fetchedPlans = await fetchHostingPlans().catch(() => DEFAULT_PLANS);
        if (!cancelled && Array.isArray(fetchedPlans) && fetchedPlans.length) {
          setPlans(fetchedPlans);
        }
        if (!isAuthenticated) {
          setWorkspace(null);
          setSites([]);
          return;
        }
        const token = await getJwtToken();
        if (!token) return;
        const ws = await fetchCallerWorkspace(userAttributes?.email, token);
        if (cancelled) return;
        setWorkspace(ws);
        if (ws?.code) {
          setSiteName((prev) => (prev === 'My Business Website' && ws.company_name ? ws.company_name : prev));
          setSiteSlug((prev) => prev || ws.code);
          setContact((prev) => ({
            ...prev,
            email: prev.email || ws.email || userAttributes?.email || '',
            phone: prev.phone || ws.phone || '',
            organizationName: prev.organizationName || ws.company_name || '',
            firstName: prev.firstName || userAttributes?.given_name || '',
            lastName: prev.lastName || userAttributes?.family_name || '',
          }));
          const loadedSites = await listWorkspaceSites(ws.code, token).catch(() => []);
          if (!cancelled) {
            setSites(loadedSites);
            onSitesLoaded?.(loadedSites);
          }
        }
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Could not load hosting details.');
      } finally {
        if (!cancelled) setLoadingInit(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, isAuthenticated, userAttributes, getJwtToken, onSitesLoaded]);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === planId) || plans[0] || DEFAULT_PLANS[0],
    [plans, planId],
  );

  const domainTotalInr = domainMode === 'buy' && selectedBuyDomain?.price ? selectedBuyDomain.price.totalInr : 0;
  const grandTotalInr = Number((activePlan.priceInr + domainTotalInr).toFixed(2));

  if (!open) return null;

  const handleSearchDomains = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspace?.code || !searchQuery.trim()) return;
    setSearching(true);
    setError(null);
    setSelectedBuyDomain(null);
    try {
      const token = await getJwtToken();
      if (!token) throw new Error('Please sign in again.');
      const res = await searchBuyableDomains(workspace.code, searchQuery.trim(), token);
      setSearchResults(res.results || []);
      const firstAvail = (res.results || []).find((r) => r.available && r.price);
      if (firstAvail) setSelectedBuyDomain(firstAvail);
    } catch (err: any) {
      setError(err?.message || 'Domain search failed.');
    } finally {
      setSearching(false);
    }
  };

  const handlePublishAndPay = async () => {
    if (!workspace?.code) {
      setError('Sign in with your Actecal workspace owner account to publish & pay.');
      return;
    }
    if (domainMode === 'buy' && !selectedBuyDomain) {
      setError('Search and pick an available domain name first.');
      return;
    }
    if (domainMode === 'byod' && !byodHost.trim()) {
      setError('Enter the domain name you already own (e.g. www.yourshop.in or yourshop.in).');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const token = await getJwtToken();
      if (!token) throw new Error('Session expired. Please sign in again.');
      const payload: Record<string, any> = {
        siteName,
        siteSlug: siteSlug || workspace.code,
        planId,
        domainMode,
        blocks,
        themeColor,
        return_origin: window.location.origin,
      };
      if (domainMode === 'buy' && selectedBuyDomain) {
        payload.domain = selectedBuyDomain.domain;
        payload.subdomainPrefix = buyPrefix;
        payload.contact = contact;
      } else if (domainMode === 'byod') {
        payload.domain = byodHost.trim();
      }
      const out = await publishAndCheckout(workspace.code, payload, token);
      if (out.domain?.records) {
        setByodInstructions(out.domain);
      }
      if (out.payment_url && out.form_data) {
        submitPayuForm(out.payment_url, out.form_data);
        return;
      }
      setNotice('Site saved! Refreshing hosted sites list.');
      const refreshed = await listWorkspaceSites(workspace.code, token);
      setSites(refreshed);
    } catch (err: any) {
      setError(err?.message || 'Could not start hosting checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpgrade = async (site: HostedSite, nextPlanId: 'growth' | 'pro') => {
    if (!workspace?.code) return;
    setUpgradingId(site.id);
    setError(null);
    try {
      const token = await getJwtToken();
      if (!token) throw new Error('Please sign in again.');
      const out = await upgradeSitePlanCheckout(workspace.code, site.id, nextPlanId, token);
      submitPayuForm(out.payment_url, out.form_data);
    } catch (err: any) {
      setError(err?.message || 'Could not start plan upgrade.');
      setUpgradingId(null);
    }
  };

  const handleVerifyByod = async (domainId: number) => {
    if (!workspace?.code) return;
    setVerifyingId(domainId);
    setError(null);
    setNotice(null);
    try {
      const token = await getJwtToken();
      if (!token) throw new Error('Please sign in again.');
      const res = await verifyExistingDomain(workspace.code, domainId, token);
      setNotice(res?.message || 'DNS verification updated.');
      if (res?.domain) setByodInstructions(res.domain);
    } catch (err: any) {
      setError(err?.message || 'DNS record not visible yet.');
    } finally {
      setVerifyingId(null);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: '#0f172a',
    border: '1px solid #334155',
    color: '#f8fafc',
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 13,
    boxSizing: 'border-box',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(2, 6, 23, 0.82)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 820,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#111827',
          border: '1px solid #1f2937',
          borderRadius: 14,
          color: '#f9fafb',
          padding: 24,
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Rocket size={20} color="#818cf8" />
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Publish &amp; Host Website</h2>
              <div style={{ fontSize: 12, color: '#9ca3af' }}>
                One-click hosting with metered monthly views, automatic HTTPS &amp; no 4-year lock-in
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {paymentBanner === 'success' && (
          <div style={{ background: '#064e3b', border: '1px solid #10b981', borderRadius: 8, padding: '10px 12px', marginBottom: 14, display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
            <CheckCircle2 size={16} color="#34d399" />
            <span>Payment confirmed! Your website hosting &amp; domain setup are active / provisioning automatically.</span>
          </div>
        )}
        {paymentBanner === 'failed' && (
          <div style={{ background: '#450a0a', border: '1px solid #ef4444', borderRadius: 8, padding: '10px 12px', marginBottom: 14, fontSize: 13 }}>
            Payment was not completed. Your draft website is still saved here — retry whenever ready.
          </div>
        )}
        {error && (
          <div style={{ background: '#450a0a', border: '1px solid #ef4444', borderRadius: 8, padding: '10px 12px', marginBottom: 14, fontSize: 13, color: '#fecaca' }}>
            {error}
          </div>
        )}
        {notice && (
          <div style={{ background: '#172554', border: '1px solid #3b82f6', borderRadius: 8, padding: '10px 12px', marginBottom: 14, fontSize: 13, color: '#bfdbfe' }}>
            {notice}
          </div>
        )}

        {!isAuthenticated && (
          <div style={{ background: '#1e293b', borderRadius: 10, padding: 16, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 13, color: '#e2e8f0' }}>
              Sign in with your Actecal workspace owner account to connect a domain, view traffic alerts, and pay via PayU.
            </div>
            <Link
              to="/login"
              style={{ background: '#6366f1', color: '#fff', padding: '8px 14px', borderRadius: 8, textDecoration: 'none', fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap' }}
            >
              Sign in
            </Link>
          </div>
        )}

        {loadingInit && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#9ca3af', marginBottom: 12 }}>
            <Loader2 size={15} /> Loading workspace &amp; hosting plans...
          </div>
        )}

        {/* Existing Hosted Sites & Traffic Limit Alerts */}
        {sites.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>
              Hosted Sites &amp; Monthly View Usage ({workspace?.code})
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {sites.map((s) => {
                const over = s.limit_reached || s.status === 'OVER_LIMIT';
                const warn = !over && s.upgrade_recommended;
                const nextPlan: 'growth' | 'pro' | null =
                  s.hosting_plan === 'starter' ? 'growth' : s.hosting_plan === 'growth' ? 'pro' : null;
                return (
                  <div
                    key={s.id}
                    style={{
                      background: over ? '#3b0d14' : warn ? '#3a2707' : '#1f2937',
                      border: `1px solid ${over ? '#ef4444' : warn ? '#f59e0b' : '#374151'}`,
                      borderRadius: 10,
                      padding: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>
                          {s.site_name}{' '}
                          <span style={{ color: '#818cf8', fontWeight: 500 }}>({s.domain})</span>
                        </div>
                        <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>
                          Plan: <strong>{s.hosting_plan}</strong> · {formatIn(s.views_this_month)} / {formatIn(s.monthly_view_limit)} views this month ({s.usage_pct}%) · Status: <strong>{s.status}</strong>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        {s.workspace_domain_id && s.status !== 'OVER_LIMIT' && (
                          <button
                            onClick={() => handleVerifyByod(s.workspace_domain_id!)}
                            disabled={verifyingId === s.workspace_domain_id}
                            style={{ background: '#334155', border: 'none', color: '#f8fafc', borderRadius: 6, padding: '6px 10px', fontSize: 12, cursor: 'pointer' }}
                          >
                            {verifyingId === s.workspace_domain_id ? 'Checking DNS...' : 'Check DNS'}
                          </button>
                        )}
                        {(over || warn) && nextPlan && (
                          <button
                            onClick={() => handleUpgrade(s, nextPlan)}
                            disabled={upgradingId === s.id}
                            style={{
                              background: over ? '#ef4444' : '#f59e0b',
                              border: 'none',
                              color: '#0f172a',
                              fontWeight: 700,
                              borderRadius: 6,
                              padding: '6px 12px',
                              fontSize: 12,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <AlertTriangle size={13} />
                            {upgradingId === s.id
                              ? 'Redirecting...'
                              : over
                              ? `Traffic Limit Reached — Upgrade to ${nextPlan.toUpperCase()}`
                              : `80%+ Traffic Used — Upgrade to ${nextPlan.toUpperCase()}`}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. Site Name & Plan */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Website Name</label>
            <input style={inputStyle} value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="Acme Textiles" />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>URL Slug</label>
            <input style={inputStyle} value={siteSlug} onChange={(e) => setSiteSlug(e.target.value)} placeholder={workspace?.code || 'acme-textiles'} />
          </div>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>
            1. Choose Low-Cost Monthly Hosting Plan
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {plans.map((p) => {
              const selected = planId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlanId(p.id)}
                  style={{
                    textAlign: 'left',
                    background: selected ? 'rgba(99, 102, 241, 0.16)' : '#1f2937',
                    border: `2px solid ${selected ? '#6366f1' : '#374151'}`,
                    borderRadius: 10,
                    padding: 12,
                    color: '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                    <span style={{ color: '#a5b4fc', fontWeight: 700, fontSize: 15 }}>{formatInr(p.priceInr)}/mo</span>
                  </div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{p.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Choose Domain */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 8 }}>
            2. Choose Website Domain
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {[
              { id: 'subdomain', label: `Free Actecal Subdomain (${(siteSlug || workspace?.code || 'your-site')}.sites.actecal.com)` },
              { id: 'buy', label: 'Buy New Domain (.in / .com / .co.in)' },
              { id: 'byod', label: 'Connect Existing Domain (Add TXT & CNAME)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomainMode(tab.id as any)}
                style={{
                  background: domainMode === tab.id ? '#6366f1' : '#1f2937',
                  color: '#fff',
                  border: '1px solid #374151',
                  borderRadius: 8,
                  padding: '8px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {domainMode === 'buy' && (
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 10, padding: 14 }}>
              <form onSubmit={handleSearchDomains} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search business or domain name (e.g. garmentcentre.in)"
                />
                <button
                  type="submit"
                  disabled={searching || !workspace}
                  style={{
                    background: '#4f46e5',
                    border: 'none',
                    color: '#fff',
                    borderRadius: 8,
                    padding: '0 14px',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Search size={14} /> {searching ? 'Checking...' : 'Check'}
                </button>
              </form>

              {searchResults.length > 0 && (
                <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
                  {searchResults.map((r) => {
                    const active = selectedBuyDomain?.domain === r.domain;
                    return (
                      <div
                        key={r.domain}
                        onClick={() => r.available && r.price && setSelectedBuyDomain(r)}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: active ? 'rgba(99,102,241,0.18)' : '#1e293b',
                          border: `1px solid ${active ? '#6366f1' : '#334155'}`,
                          cursor: r.available ? 'pointer' : 'not-allowed',
                          opacity: r.available ? 1 : 0.55,
                          fontSize: 13,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Globe size={14} color={r.available ? '#34d399' : '#94a3b8'} />
                          <strong>{r.domain}</strong>
                          <span style={{ fontSize: 11, color: r.available ? '#34d399' : '#f87171' }}>
                            {r.available ? 'Available' : 'Taken'}
                          </span>
                        </div>
                        <div style={{ fontWeight: 600 }}>
                          {r.price ? `${formatInr(r.price.totalInr)}/yr (incl. GST)` : '—'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedBuyDomain && (
                <div>
                  <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 8 }}>
                    Site URL format:{' '}
                    <select
                      value={buyPrefix}
                      onChange={(e) => setBuyPrefix(e.target.value as any)}
                      style={{ background: '#1e293b', color: '#fff', border: '1px solid #334155', borderRadius: 6, padding: '4px 8px' }}
                    >
                      <option value="www">www.{selectedBuyDomain.domain} (Recommended CNAME)</option>
                      <option value="@">{selectedBuyDomain.domain} (Direct apex domain via Alias)</option>
                      <option value="shop">shop.{selectedBuyDomain.domain}</option>
                    </select>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#9ca3af', marginBottom: 6 }}>
                    Domain Owner Details (registered in your business name)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
                    <input style={inputStyle} placeholder="First name *" value={contact.firstName} onChange={(e) => setContact({ ...contact, firstName: e.target.value })} />
                    <input style={inputStyle} placeholder="Last name *" value={contact.lastName} onChange={(e) => setContact({ ...contact, lastName: e.target.value })} />
                    <input style={inputStyle} placeholder="Email *" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                    <input style={inputStyle} placeholder="Phone (10 digits) *" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
                    <input style={inputStyle} placeholder="Company / Shop Name" value={contact.organizationName} onChange={(e) => setContact({ ...contact, organizationName: e.target.value })} />
                    <input style={inputStyle} placeholder="Street Address *" value={contact.addressLine1} onChange={(e) => setContact({ ...contact, addressLine1: e.target.value })} />
                    <input style={inputStyle} placeholder="City *" value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} />
                    <input style={inputStyle} placeholder="State (e.g. MH) *" value={contact.state} onChange={(e) => setContact({ ...contact, state: e.target.value })} />
                    <input style={inputStyle} placeholder="PIN / ZIP *" value={contact.zipCode} onChange={(e) => setContact({ ...contact, zipCode: e.target.value })} />
                  </div>
                </div>
              )}
            </div>
          )}

          {domainMode === 'byod' && (
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 10, padding: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>
                Existing Domain (use www.yourdomain.com or bare root yourdomain.com)
              </label>
              <input
                style={inputStyle}
                value={byodHost}
                onChange={(e) => setByodHost(e.target.value)}
                placeholder="www.yourcompany.in"
              />
              {byodInstructions?.records && (
                <div style={{ marginTop: 10, fontSize: 12, background: '#1e293b', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>Add these DNS records at your registrar:</div>
                  <div>TXT Host: <code>{byodInstructions.records.txt?.name}</code></div>
                  <div>TXT Value: <code>{byodInstructions.records.txt?.value}</code></div>
                  <div>CNAME Target: <code>{byodInstructions.records.cname?.value}</code></div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div
          style={{
            borderTop: '1px solid #1f2937',
            paddingTop: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 13, color: '#cbd5e1' }}>
            <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} color="#34d399" />
            Total due today:{' '}
            <strong style={{ fontSize: 16, color: '#fff' }}>{formatInr(grandTotalInr)}</strong>
            {domainTotalInr > 0 && (
              <span style={{ fontSize: 12, color: '#9ca3af' }}>
                {' '}({formatInr(activePlan.priceInr)} hosting + {formatInr(domainTotalInr)} domain)
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={submitting || !workspace}
            onClick={handlePublishAndPay}
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '10px 20px',
              fontSize: 14,
              fontWeight: 700,
              cursor: submitting || !workspace ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={16} />
            {submitting ? 'Preparing PayU Checkout...' : `Pay ${formatInr(grandTotalInr)} & Host Now`}
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
