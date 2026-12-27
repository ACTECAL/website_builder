import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../styles/Home.css";
import { appModules } from "../data/appModules";
import { Product } from "../data/products";
import { productsApi } from "../services/productsApi";
import { AdvisorDropdown } from '../components/AdvisorDropdown';
import {
  Cpu,
  ShoppingCart,
  Users,
  Activity,
  ArrowRight,
  MousePointer2,
  Mail,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
  Layers,
  TrendingUp,
  Monitor,
  Box,
  Headphones,
  Link2,
  Lock,
  Settings2,
  Star,
} from "lucide-react";
import { BASE_URL } from "./Profile";

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
const [plans, setPlans] = useState<any[]>([]);
const [plansLoading, setPlansLoading] = useState<boolean>(true);
const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);


  useEffect(() => {
    const loadProducts = async () => {
      try {
        setProductsLoading(true);
        const fetchedProducts = await productsApi.getCachedProducts();
        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setProductsLoading(false);
      }
    };
    loadProducts();
  }, []);

useEffect(() => {
  const loadPlans = async () => {
    try {
      setPlansLoading(true);

      const response = await fetch(
        `${BASE_URL}/api/subscriptions/plans`
      );
      const result = await response.json();

      if (result.success) {
        const formattedPlans = result.data.map((plan: any) => {
          let parsedFeatures = {};

          try {
            parsedFeatures = plan.features
              ? JSON.parse(plan.features)
              : {};
          } catch (e) {
            console.error("Feature parse error:", e);
          }

          return {
            ...plan,
            features: parsedFeatures,
          };
        });

        setPlans(formattedPlans);
      }
    } catch (error) {
      console.error("Failed to load plans:", error);
    } finally {
      setPlansLoading(false);
    }
  };

  loadPlans();
}, []);
  const getProductIconColor = (productName: string) => {
    const colors: Record<string, string> = {
      'ERP':           '#2563eb',
      'Exam':          '#14b8a6',
      'Account':       '#10b981',
      'Website':       '#f97316',
      'CRM':           '#ef4444',
      'HR':            '#ec4899',
      'Inventory':     '#8b5cf6',
      'Manufacturing': '#f59e0b',
    };
    for (const key of Object.keys(colors)) {
      if (productName.toLowerCase().includes(key.toLowerCase())) return colors[key];
    }
    return '#2563eb';
  };

  const getProductIconBg = (productName: string) => {
    const bgs: Record<string, string> = {
      'ERP':           '#eff6ff',
      'Exam':          '#f0fdfa',
      'Account':       '#f0fdf4',
      'Website':       '#fff7ed',
      'CRM':           '#fef2f2',
      'HR':            '#fdf2f8',
      'Inventory':     '#faf5ff',
      'Manufacturing': '#fffbeb',
    };
    for (const key of Object.keys(bgs)) {
      if (productName.toLowerCase().includes(key.toLowerCase())) return bgs[key];
    }
    return '#eff6ff';
  };

  const getProductIcon = (productName: string) => {
    const icons: Record<string, React.ReactNode> = {
      'ERP':           <Monitor size={22} />,
      'Exam':          <ShieldCheck size={22} />,
      'Account':       <Activity size={22} />,
      'Website':       <Box size={22} />,
      'CRM':           <Users size={22} />,
      'HR':            <ShieldCheck size={22} />,
      'Inventory':     <Box size={22} />,
      'Manufacturing': <Cpu size={22} />,
    };
    for (const key of Object.keys(icons)) {
      if (productName.toLowerCase().includes(key.toLowerCase())) return icons[key];
    }
    return <Box size={22} />;
  };

  const whyFeatures = [
    {
      icon: <Link2 size={22} />,
      iconBg: '#eff6ff',
      iconColor: '#2563eb',
      title: 'Single URL, Multiple Apps',
      desc: 'Access all your business tools from one domain. Centralized management means faster onboarding, unified SSO, and a simpler IT footprint.',
      bullets: ['Unified login across all apps', 'Centralized user management', 'Single billing & subscription'],
    },
    {
      icon: <Lock size={22} />,
      iconBg: '#f0fdf4',
      iconColor: '#10b981',
      title: 'Secure & Isolated',
      desc: "Each environment gets its own dedicated database. Your data is never co-mingled with other tenants — enterprise-grade isolation by default.",
      bullets: ['Dedicated database per tenant', 'End-to-end encryption at rest', 'GDPR & HIPAA compliance ready'],
    },
    {
      icon: <Settings2 size={22} />,
      iconBg: '#faf5ff',
      iconColor: '#8b5cf6',
      title: 'Fully Customizable',
      desc: 'Tailor every module to your specific workflows. Custom fields, reports, automations, and role-based access — no code required.',
      bullets: ['Custom fields & views', 'Drag-and-drop automation builder', 'Role-based access control'],
    },
  ];

  const testimonials = [
    {
      initials: 'GC',
      text: '"Switching our billing, GST returns, and barcode inventory onto Actecal cut end-of-day stock reconciliation from two hours to ten minutes."',
      name: 'Garment & Retail Workflow',
      role: 'POS · GST Billing · Batch Inventory',
      stars: 5,
    },
    {
      initials: 'HC',
      text: '"OPD queues, doctor consultations, pharmacy billing, and DICOM PACS imaging work from one hospital URL without separate logins."',
      name: 'Hospital & Diagnostic Suite',
      role: 'HMS · OPD Queue · Spectra PACS',
      stars: 5,
    },
    {
      initials: 'EC',
      text: '"Automated test generation and browser/app proctoring helped our coaching batches run weekly assessments effortlessly."',
      name: 'Schools & Exam Centres',
      role: 'Exam Proctor · LMS · Reports',
      stars: 5,
    },
  ];

  const faqs = [
    { q: 'How long is the free demo?', a: 'Every new workspace gets a full 90-day (3-month) free demo — no credit card required. Once 90 days end, your database remains protected for 30 days in Export-Only mode so you can export GST, ledger, and stock reports or revive anytime.' },
    { q: 'How fast does quick workspace setup take?', a: 'Under 2 minutes. Type your business name for an instant workspace URL, verify your email OTP, pick ERP, HMS or Exam, and launch immediately.' },
    { q: 'Can I customize modules and custom domains later?', a: 'Yes! Start with recommended modules and toggle inventory, GST accounting, manufacturing, HMS/PACS, or WhatsApp storefront anytime from Settings, including mapping your own custom domain.' },
    { q: 'Is my data isolated and safe?', a: 'Every workspace runs with dedicated database isolation, AWS Cognito authentication, encryption at rest, and scheduled revival reminders before archival.' },
    { q: 'What happens when my 3-month demo expires?', a: 'You keep full login and report-export access (Balance Sheet, P&L, Stock, GST & patient reports) for 30 days. Paying any plan revives full read/write workflows in one click without losing a single record.' },
    { q: 'Do you support GST billing, PACS and Indian compliance?', a: 'Yes — GST invoicing, GSTR-2B matching, MSME 43B(h), TDS sections, ABHA/HMS, and OHIF/DICOM PACS gateways are built natively for Indian businesses and clinics.' },
  ];
const getFeatureList = (plan: any) => {
  const f = plan.features || {};

  return [
    f.modules ? `Modules: ${f.modules.join(", ")}` : null,
    f.support ? `Support: ${f.support}` : null,
    f.storage ? `Storage: ${f.storage}` : null,
    plan.max_users === -1
      ? "Unlimited users"
      : `Up to ${plan.max_users} users`,
    plan.max_devices === -1
      ? "Unlimited devices"
      : `Up to ${plan.max_devices} devices`,
  ].filter(Boolean);
};
  return (
    <div className="home-container">

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section className="h-hero">
        <div className="h-container h-hero-inner">
          <div className="h-hero-badge">
            <span className="h-badge-dot" />
            90-Day (3-Month) Free Demo · Instant Cloud Setup · India GST &amp; HMS Ready
          </div>

          <h1 className="h-hero-title">
            One Cloud Workspace.<br />
            <span className="h-hero-title-blue">ERP, GST, HMS &amp; Exams.</span>
          </h1>

          <p className="h-hero-desc">
            Launch your isolated workspace in 2 minutes. Free for 3 full months,
            with effortless report exports and one-click revival anytime.
          </p>

          <div className="h-hero-actions">
            <Link to="/get-started" className="h-btn h-btn-blue">
              <Zap size={16} /> Start 3-Month Free Demo
            </Link>
            <a href="#apps" className="h-btn h-btn-ghost">
              Explore Products
            </a>
          </div>

          {/* Platform proof points: factual labels, not unverified usage or uptime claims. */}
          <div className="h-hero-stats">
            <div className="h-stat">
              <span className="h-stat-num">90 Days</span>
              <span className="h-stat-lbl">Free demo + 30d export</span>
            </div>
            <div className="h-stat-divider" />
            <div className="h-stat">
              <span className="h-stat-num">2 Min</span>
              <span className="h-stat-lbl">Quick OTP signup</span>
            </div>
            <div className="h-stat-divider" />
            <div className="h-stat">
              <span className="h-stat-num">Dedicated DB</span>
              <span className="h-stat-lbl">Per-tenant isolation</span>
            </div>
            <div className="h-stat-divider" />
            <div className="h-stat">
              <span className="h-stat-num">Modular</span>
              <span className="h-stat-lbl">Pay only for what you use</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRODUCTS ────────────────────────── */}
      <section className="h-apps" id="apps">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">PRODUCTS</p>
            <h2 className="h-section-title">Pick a product. Add the modules you need.</h2>
            <p className="h-section-sub">
              Powerful apps, one unified platform. Deploy what you need, when you need it.
            </p>
          </div>

          {productsLoading ? (
            <div className="h-loading">
              <div className="h-spinner" />
              <p>Loading products…</p>
            </div>
          ) : (
            <div className="h-apps-grid">
              {products.map((product, idx) => {
                const color = getProductIconColor(product.name);
                const bg    = getProductIconBg(product.name);
                return (
                  <Link
                    key={product.name}
                    to={`/get-started?product=${encodeURIComponent(product.name)}`}
                    className="h-app-card"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <div className="h-app-icon" style={{ background: bg, color }}>
                      {getProductIcon(product.name)}
                    </div>
                    <div>
                      <div className="h-app-name">{product.name}</div>
                      <div className="h-app-cat" style={{ color }}>
                        {product.modules?.length
                          ? `${product.modules.length} MODULES`
                          : 'BUSINESS SUITE'}
                      </div>
                    </div>
                    <p className="h-app-desc">
                      Complete {product.name.toLowerCase()} solution with advanced analytics,
                      reporting, and seamless integrations built-in.
                    </p>
                    <span className="h-app-link" style={{ color }}>
                      Explore {product.name} →
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── WHY US ─────────────────────────────────────────────── */}
      <section className="h-why">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">WHY US</p>
            <h2 className="h-section-title">Built Different. Built Better.</h2>
            <p className="h-section-sub">
              A platform designed around the way modern businesses actually operate.
            </p>
          </div>

          <div className="h-why-grid">
            {whyFeatures.map((f) => (
              <div key={f.title} className="h-why-card">
                <div className="h-why-icon" style={{ background: f.iconBg, color: f.iconColor }}>
                  {f.icon}
                </div>
                <h3 className="h-why-title">{f.title}</h3>
                <p className="h-why-desc">{f.desc}</p>
                <ul className="h-why-list">
                  {f.bullets.map((b) => (
                    <li key={b} className="h-why-item">
                      <CheckCircle2 size={14} style={{ color: '#22c55e', flexShrink: 0 }} /> {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ────────────────────────────────────────────── */}
     <section className="h-pricing" id="pricing">
  <div className="h-container">
    <div className="h-section-hdr">
      <p className="h-section-label">PRICING</p>
      <h2 className="h-section-title">Simple, Transparent Pricing</h2>
      <p className="h-section-sub">
        Start with a 90-day (3-month) free demo — upgrade smoothly anytime to keep your DB active.
      </p>
    </div>

    {plansLoading ? (
      <div className="h-loading">
        <div className="h-spinner" />
        <p>Loading plans…</p>
      </div>
    ) : (
      <div className="h-pricing-grid">
        {plans.map((plan: any, idx: number) => {
          const isFree = plan.price === "0.00";

          return (
            <div
         key={plan.id}
  className={`h-price-card ${selectedPlanId === plan.id ? "h-price-selected" : ""}`}
  onClick={() => setSelectedPlanId(plan.id)}
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              {/* {plan.name === "Standard" && (
  <div className="h-plan-badge h-plan-badge-pop">
    ⭐ Most Popular
  </div>
)} */}
              {/* PLAN NAME */}
              <h3 className="h-plan-name">{plan.name}</h3>

              {/* DESCRIPTION */}
              <p className="h-plan-tag">{plan.description}</p>

              {/* PRICE */}
              <div className="h-plan-price">
                <span className="h-price-dollar">₹</span>
                <span className="h-price-amt"> {Number(plan.price)}</span>
                <span className="h-price-per">
                  /{plan.billing_cycle}
                </span>
              </div>

              {/* FEATURES */}
     <ul className="h-plan-feats">
  {getFeatureList(plan).map((feature, i) => (
    <li key={i} className="h-plan-feat">
      <CheckCircle2 size={14} style={{ color: "#22c55e" }} />
      {feature}
    </li>
  ))}
</ul>
              {/* BUTTON */}
              <Link
                to={`/get-started?planId=${plan.id}&planName=${plan.name}`}
                className="h-plan-btn"
              >
                {isFree ? "Get Started Free" : `Buy ${plan.name}`}
              </Link>
            </div>
          );
        })}
      </div>
    )}

          <p className="h-pricing-note">
            🔒 No credit card required for 3-month demo. 30-day export-only safety window after expiry.
          </p>
  </div>
</section>

      {/* ── TESTIMONIALS ───────────────────────────────────────── */}
      <section className="h-testimonials">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">TESTIMONIALS</p>
            <h2 className="h-section-title">What Our Clients Say</h2>
            <p className="h-section-sub">Real stories from real businesses.</p>
          </div>
          <div className="h-testi-grid">
            {testimonials.map((t) => (
              <div key={t.name} className="h-testi-card">
                <div className="h-testi-stars">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star key={i} size={14} fill="#f59e0b" stroke="none" />
                  ))}
                </div>
                <p className="h-testi-text">{t.text}</p>
                <div className="h-testi-author">
                  <div className="h-testi-avatar">{t.initials}</div>
                  <div>
                    <div className="h-testi-name">{t.name}</div>
                    <div className="h-testi-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ──────────────────────────────────────────────── */}
      <section className="h-stats">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">BY THE NUMBERS</p>
            <h2 className="h-section-title">Impressive Results</h2>
            <p className="h-section-sub">Join thousands of successful businesses.</p>
          </div>
          <div className="h-stats-grid">
            {[
              { icon: <Users size={28} />, num: '10,000+', lbl: 'Active Users',    desc: 'Growing daily' },
              { icon: <CheckCircle2 size={28} />, num: '99.9%',  lbl: 'Uptime',       desc: 'Reliable service' },
              { icon: <Headphones size={28} />, num: '24/7',   lbl: 'Support',      desc: 'Always here' },
              { icon: <Zap size={28} />,         num: '150+',   lbl: 'Features',     desc: 'Powerful tools' },
            ].map((s) => (
              <div key={s.lbl} className="h-stat-card">
                <div className="h-stat-icon">{s.icon}</div>
                <div className="h-stat-num2">{s.num}</div>
                <div className="h-stat-lbl2">{s.lbl}</div>
                <div className="h-stat-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────── */}
      <section className="h-faq">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">FAQ</p>
            <h2 className="h-section-title">Frequently Asked Questions</h2>
            <p className="h-section-sub">Everything you need to know about our platform.</p>
          </div>
          <div className="h-faq-grid">
            {faqs.map((f) => (
              <div key={f.q} className="h-faq-card">
                <div className="h-faq-q">
                  <h4>{f.q}</h4>
                  <span className="h-faq-icon">+</span>
                </div>
                <div className="h-faq-a"><p>{f.a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RESOURCES ──────────────────────────────────────────── */}
      {/* <section className="h-resources">
        <div className="h-container">
          <div className="h-section-hdr">
            <p className="h-section-label">RESOURCES</p>
            <h2 className="h-section-title">Learn & Grow</h2>
            <p className="h-section-sub">Podcasts, guides, and insights for your business.</p>
          </div>
          <div className="h-res-grid">
            {[
              { title: 'Digital Transformation Success Stories', dur: '45 min', date: '2 days ago', desc: 'Learn how businesses transformed their operations with our platform.' },
              { title: 'Future of Business Management', dur: '32 min', date: '1 week ago', desc: 'Industry experts discuss trends and innovations in business software.' },
              { title: 'Scaling Your Business Smartly', dur: '28 min', date: '2 weeks ago', desc: 'Tips and strategies for sustainable business growth.' },
            ].map((r) => (
              <div key={r.title} className="h-res-card">
                <div className="h-res-thumb">
                  <div className="h-play-btn"><Play size={20} /></div>
                </div>
                <div className="h-res-body">
                  <span className="h-res-type">Podcast</span>
                  <h3 className="h-res-title">{r.title}</h3>
                  <p className="h-res-desc">{r.desc}</p>
                  <div className="h-res-meta">
                    <span>{r.dur}</span>
                    <span>{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* ── CTA ────────────────────────────────────────────────── */}
      {/* <section className="h-cta">
        <div className="h-container">
          <div className="h-cta-inner">
            <p className="h-section-label" style={{ color: 'rgba(255,255,255,0.7)' }}>READY TO START?</p>
            <h2 className="h-cta-title">Transform Your Business Today</h2>
            <p className="h-cta-sub">Join thousands of successful businesses using our platform.</p>
            <div className="h-cta-actions">
              <Link to="/get-started" className="h-btn h-btn-cta-white">
                Get Started Free <ArrowRight size={16} />
              </Link>
              <Link to="/contact" className="h-btn h-btn-cta-ghost">
                Talk to Sales <Users size={16} />
              </Link>
            </div>
            <div className="h-cta-checks">
              {['No credit card required', '14-day free trial', 'Cancel anytime'].map((c) => (
                <span key={c} className="h-cta-check">
                  <CheckCircle2 size={15} style={{ color: '#22c55e' }} /> {c}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section> */}

      {/* ── TRUSTED BY ─────────────────────────────────────────── */}
      <section className="h-trusted">
        <div className="h-container">
          <p className="h-trusted-lbl">Built for modern Indian businesses &amp; institutions</p>
          <div className="h-trusted-logos">
            {[
              { icon: '🏭', name: 'Manufacturing & Garments' },
              { icon: '🏥', name: 'Hospitals & Clinics (HMS)' },
              { icon: '🩻', name: 'Diagnostics & PACS' },
              { icon: '🛒', name: 'Retail POS & E-Commerce' },
              { icon: '🎓', name: 'Schools & Exam Proctor' },
              { icon: '📊', name: 'GST Accounting' },
            ].map((l) => (
              <div key={l.name} className="h-trusted-logo">
                <span>{l.icon}</span> {l.name}
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;