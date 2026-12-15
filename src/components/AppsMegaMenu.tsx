import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Building2, Calculator, HeartPulse, ScanLine } from 'lucide-react';
import '../styles/AppsMegaMenu.css';

// Actecal's real products. Each name opens its page on the corporate site (actecal.com); the footer of the
// menu starts onboarding. `product` must match an onboarding catalog name (ERP, HMS or Exam).
export const ACTECAL_PRODUCTS = [
  { name: 'Actecal ERP', text: 'Cloud ERP for manufacturers and traders', href: 'https://actecal.com/products/erp', product: 'ERP', icon: Building2 },
  { name: 'Actecal Accounts', text: 'GST accounting, built into ERP', href: 'https://actecal.com/products/accounts', product: 'ERP', icon: Calculator },
  { name: 'Actecal HMS', text: 'Hospital management with ABHA', href: 'https://actecal.com/products/hms', product: 'HMS', icon: HeartPulse },
  { name: 'Actecal Spectra', text: 'Cloud PACS and DICOM viewer', href: 'https://actecal.com/products/spectra-pacs', product: 'HMS', icon: ScanLine },
  { name: 'Actecal Exam Proctor', text: 'Secure computer-based exams', href: 'https://actecal.com/products/exam-proctor', product: 'Exam', icon: BookOpen },
];

export const AppsMegaMenu: React.FC<{
  isOpen: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}> = ({ isOpen, onMouseEnter, onMouseLeave }) => {
  if (!isOpen) return null;

  return (
    <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className="apps-mega-menu">
      <div className="apps-mega-menu-content">
        <ul className="ap-products">
          {ACTECAL_PRODUCTS.map(({ name, text, href, icon: Icon }) => (
            <li key={name}>
              <a href={href} className="ap-product">
                <span className="ap-product-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="ap-product-name">
                    {name}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                  <span className="ap-product-text">{text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="apps-mega-menu-footer">
        <div className="footer-links-container">
          <Link to="/get-started" className="footer-link">
            <div className="footer-link-icon-wrapper">
              <ArrowRight size={16} aria-hidden="true" />
            </div>
            Launch your workspace
          </Link>
          <a href="https://actecal.com/products" className="footer-link">
            <div className="footer-link-icon-wrapper">
              <ArrowUpRight size={16} aria-hidden="true" />
            </div>
            Compare all products
          </a>
        </div>
      </div>
    </div>
  );
};
