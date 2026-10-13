import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import '../styles/AdvisorDropdown.css';

interface AdvisorDropdownProps {
    variant?: 'default' | 'on-card';
}

export const AdvisorDropdown: React.FC<AdvisorDropdownProps> = ({ variant = 'default' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const toggleDropdown = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsOpen(!isOpen);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={`advisor-dropdown-container ${variant === 'on-card' ? 'on-card' : ''}`} ref={dropdownRef}>
            <button
                className="advisor-btn"
                onClick={toggleDropdown}
                aria-expanded={isOpen ? "true" : "false"}
            >
                Meet an advisor
                {variant === 'default' && <ChevronDown size={20} />}
            </button>

            <div className={`advisor-dropdown-menu ${isOpen ? 'is-open' : ''}`}>
                <Link
                    to="/contact?interest=erp"
                    className="advisor-dropdown-item"
                    onClick={() => setIsOpen(false)}
                >
                    Book a product demo <span>ERP, HMS or Exam Proctor</span>
                </Link>
                <Link
                    to="/contact?interest=custom-software"
                    className="advisor-dropdown-item"
                    onClick={() => setIsOpen(false)}
                >
                    Discuss a custom project <span>Web, mobile and AI builds</span>
                </Link>
            </div>
        </div>
    );
};

export default AdvisorDropdown;
