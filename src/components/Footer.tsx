import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Github, HelpCircle, Linkedin, Mail, MapPin } from 'lucide-react';
import '../styles/Footer.css';

const Footer: React.FC = () => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="ft-footer">
      <div className="ft-main">
        <div className="ft-container">
          <div className="ft-brand">
            <div className="ft-logo">
              <img src="/actecal-logo.svg" alt="Actecal — engineered at altitude" width="246" height="45" />
            </div>
            <p className="ft-brand-desc">
              AI-first products and custom software for manufacturing, healthcare, fintech, insurtech and education, from Actecal Private Limited.
            </p>
            <div className="ft-socials">
              <Link to="/help-center" className="ft-social-btn" aria-label="Help centre">
                <HelpCircle size={16} />
              </Link>
              <a href="https://www.linkedin.com/company/actecal/" target="_blank" rel="noopener noreferrer" className="ft-social-btn" aria-label="Actecal on LinkedIn">
                <Linkedin size={16} />
              </a>
              <a href="https://github.com/ACTECAL" target="_blank" rel="noopener noreferrer" className="ft-social-btn" aria-label="Actecal on GitHub">
                <Github size={16} />
              </a>
            </div>
          </div>

          <div className="ft-cols">
            <div className="ft-col">
              <h4 className="ft-col-title">PLATFORM</h4>
              <ul className="ft-col-links">
                <li><Link to="/get-started">Get started</Link></li>
                <li><a href="https://actecal.com/products">Products</a></li>
                <li><a href="https://actecal.com/tools">Free tools</a></li>
                <li><Link to="/pricing">Pricing</Link></li>
                <li><Link to="/security">Security</Link></li>
              </ul>
            </div>

            <div className="ft-col">
              <h4 className="ft-col-title">COMPANY</h4>
              <ul className="ft-col-links">
                <li><a href="https://actecal.com/about">About Actecal</a></li>
                <li><a href="https://actecal.com/careers">Careers</a></li>
                <li><a href="https://actecal.com/contact">Contact</a></li>
                <li><a href="https://actecal.com">Corporate website</a></li>
              </ul>
            </div>

            <div className="ft-col">
              <h4 className="ft-col-title">LEGAL</h4>
              <ul className="ft-col-links">
                <li><a href="https://actecal.com/privacy-policy">Privacy policy</a></li>
                <li><a href="https://actecal.com/terms-and-conditions">Terms and conditions</a></li>
                <li><a href="https://actecal.com/refund-policy">Refund policy</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="ft-bottom">
        <div className="ft-container ft-bottom-inner">
          <span className="ft-copy">© {new Date().getFullYear()} Actecal Private Limited. All rights reserved.</span>
          <a href="mailto:sales@actecal.com" className="ft-email">
            <Mail size={13} /> sales@actecal.com
          </a>
          <div className="ft-bottom-right">
            <span className="ft-status"><MapPin size={13} /> Engineered at altitude · Almora, Uttarakhand</span>
            <button className="ft-back-top" onClick={scrollToTop}>
              <ArrowUp size={13} /> Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
