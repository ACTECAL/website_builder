import React from 'react';
import './App.css';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BuilderProvider } from './components/builder/BuilderContext';
import { RequireAuth } from './auth/RequireAuth';
import SiteLayout from './components/SiteLayout';
import Home from './pages/Home';
import Footer from './components/Footer';
import Security from './pages/Security';
import Profile from './pages/Profile';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailure from './pages/PaymentFailure';
import Logout from './pages/Logout';


const Pricing = React.lazy(() => import('./pages/Pricing').then(m => ({ default: m.Pricing })));
const Contact = React.lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));
const About = React.lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const Features = React.lazy(() => import('./pages/Features').then(m => ({ default: m.Features })));
const Blog = React.lazy(() => import('./pages/Blog').then(m => ({ default: m.Blog })));
const BlogPost = React.lazy(() => import('./pages/BlogPost').then(m => ({ default: m.BlogPost })));
const Careers = React.lazy(() => import('./pages/Careers').then(m => ({ default: m.Careers })));
const Docs = React.lazy(() => import('./pages/Docs').then(m => ({ default: m.Docs })));
const NotFound = React.lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })));
const Billing = React.lazy(() => import('./pages/Billing').then(m => ({ default: m.Billing })));
const Plan = React.lazy(() => import('./pages/Plan').then(m => ({ default: m.Plan })));
const ContactSales = React.lazy(() => import('./pages/ContactSales').then(m => ({ default: m.ContactSales })));
const Login = React.lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
const TermsOfService = React.lazy(() => import('./pages/TermsOfService').then(m => ({ default: m.TermsOfService })));
const CookiePolicy = React.lazy(() => import('./pages/CookiePolicy').then(m => ({ default: m.CookiePolicy })));
const HelpCenter = React.lazy(() => import('./pages/HelpCenter').then(m => ({ default: m.HelpCenter })));
const APIReference = React.lazy(() => import('./pages/APIReference').then(m => ({ default: m.APIReference })));
const Status = React.lazy(() => import('./pages/Status').then(m => ({ default: m.Status })));


const LaunchPlan = React.lazy(() => import('./pages/LaunchPlan'));
const LearnMore = React.lazy(() => import('./pages/LearnMore').then(m => ({ default: m.LearnMore })));
const GetStarted = React.lazy(() => import('./pages/GetStarted').then(m => ({ default: m.GetStarted })));

// const EliteLoader = () => (
//   <div className="elite-loader-container">
//     <div className="elite-loader-spinner" />
//     <div className="elite-loader-text">
//       Loading Actecal
//     </div>
//   </div>
// );


 export const EliteLoader: React.FC = () => (
  <div className="el-overlay">
    <div className="el-box">

      {/* Spinner ring + logo icon */}
      <div className="el-spinner-wrap">
        <div className="el-ring" />
        <div className="el-logo-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M13 2L4 14h8l-1 8 9-12h-8l1-8z"
              fill="white"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Label */}
      <p className="el-label">Loading Actecal</p>

      {/* Progress bar */}
      <div className="el-track">
        <div className="el-fill" />
      </div>

    </div>
  </div>
);

// export default EliteLoader;
function App() {
  const location = useLocation();
  const hideChrome = location.pathname.startsWith('/get-started') ||
    location.pathname.startsWith('/choose-apps') ||
    location.pathname === '/login' ||
    location.pathname === '/signup';
  return (
      <BuilderProvider>
        <SiteLayout>
          <React.Suspense fallback={<EliteLoader />}>
            <Routes>
          <Route path="/" element={<Home />} />
          {/* ... (all other routes follow the same structure) */}
          <Route path="/launch-plan" element={<LaunchPlan />} />

          <Route path="/pricing" element={<Pricing />} />
          <Route path="/get-started" element={<GetStarted />} />
          <Route path="/choose-apps" element={<GetStarted />} />
          <Route path="/learn-more" element={<LearnMore />} />
          <Route path="/plans/:planId" element={<Plan />} />
          <Route path="/billing" element={<RequireAuth><Billing /></RequireAuth>} />
          <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="/success" element={<PaymentSuccess />} />
          <Route path="/failure" element={<PaymentFailure />} />
          {/* There is no self sign-up: tenant_be creates the account during onboarding. */}
          <Route path="/signup" element={<Navigate to="/get-started" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/contact-sales" element={<ContactSales />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="/solutions" element={<Navigate to="/" replace />} />
          <Route path="/features" element={<Features />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/help-center" element={<HelpCenter />} />
          <Route path="/api-reference" element={<APIReference />} />
          <Route path="/status" element={<Status />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          {/* Retired pages (copied third-party content, removed 2026-10-10) go to the homepage. */}
          <Route path="/apps/*" element={<Navigate to="/" replace />} />
          <Route path="/industries" element={<Navigate to="/" replace />} />
          <Route path="/industries/*" element={<Navigate to="/" replace />} />
          <Route path="/industries" element={<Navigate to="/" replace />} />
          <Route path="/community" element={<Navigate to="/" replace />} />
          <Route path="/tutorials" element={<Navigate to="/" replace />} />
          <Route path="/certifications" element={<Navigate to="/" replace />} />
          <Route path="/training" element={<Navigate to="/" replace />} />
          <Route path="/podcast" element={<Navigate to="/" replace />} />
          <Route path="/education-program" element={<Navigate to="/" replace />} />
          <Route path="/scale-up!-business-game" element={<Navigate to="/" replace />} />
          <Route path="/download" element={<Navigate to="/" replace />} />
          <Route path="/compare-editions" element={<Navigate to="/" replace />} />
          <Route path="/releases" element={<Navigate to="/" replace />} />
          <Route path="/github" element={<Navigate to="/" replace />} />
          <Route path="/forum" element={<Navigate to="/" replace />} />
          <Route path="/third-party" element={<Navigate to="/" replace />} />
          <Route path="/studio" element={<Navigate to="/" replace />} />
          <Route path="/cloud" element={<Navigate to="/" replace />} />
          <Route path="/translations" element={<Navigate to="/" replace />} />
          <Route path="/become-a-partner" element={<Navigate to="/" replace />} />
          <Route path="/services-for-partners" element={<Navigate to="/" replace />} />
          <Route path="/register-your-accounting-firm" element={<Navigate to="/" replace />} />
          <Route path="/find-a-partner" element={<Navigate to="/" replace />} />
          <Route path="/find-an-accountant" element={<Navigate to="/" replace />} />
          <Route path="/meet-an-advisor" element={<Navigate to="/" replace />} />
          <Route path="/implementation-services" element={<Navigate to="/" replace />} />
          <Route path="/customer-references" element={<Navigate to="/" replace />} />
          <Route path="/upgrades" element={<Navigate to="/" replace />} />
          <Route path="/security" element={<Security />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </React.Suspense>
      {!hideChrome && <Footer />}
    </SiteLayout>
  </BuilderProvider>
  );
}

export default App;

