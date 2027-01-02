import React, { useEffect, useRef } from 'react';

export const DevEnvBanner: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const hostname =
    typeof window !== 'undefined' ? String(window.location.hostname || '').toLowerCase() : '';
  const pathname = typeof window !== 'undefined' ? String(window.location.pathname || '') : '';
  const isDevHost =
    hostname.includes('erp-dev.') ||
    hostname.includes('shop-dev.') ||
    hostname.includes('-dev.') ||
    hostname === 'dev.actecal.com' ||
    hostname.includes('localhost');

  const prodUrl = (() => {
    if (hostname.includes('erp-dev.actecal.com')) {
      return `https://${hostname.replace('erp-dev.actecal.com', 'erp.actecal.com')}${pathname}`;
    }
    if (hostname === 'dev.actecal.com') {
      return `https://actecal.com${pathname}`;
    }
    return 'https://erp.actecal.com';
  })();

  useEffect(() => {
    if (!isDevHost) {
      document.documentElement.style.setProperty('--actecal-banner-h', '0px');
      return undefined;
    }
    const sync = () => {
      const h = ref.current ? Math.ceil(ref.current.getBoundingClientRect().height) : 0;
      document.documentElement.style.setProperty('--actecal-banner-h', `${h}px`);
    };
    sync();
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('resize', sync);
      document.documentElement.style.setProperty('--actecal-banner-h', '0px');
    };
  }, [isDevHost]);

  if (!isDevHost) return null;

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1200,
        background: '#fef3c7',
        color: '#78350f',
        borderBottom: '1px solid #f59e0b',
        padding: '6px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        fontSize: '12.5px',
        fontWeight: 600,
      }}
    >
      <span>TEST / UAT ENVIRONMENT — Internal testing &amp; approved UAT testers only.</span>
      <a
        href={prodUrl}
        style={{
          background: '#92400e',
          color: '#ffffff',
          textDecoration: 'none',
          borderRadius: '6px',
          padding: '3px 10px',
          fontWeight: 700,
          fontSize: '11.5px',
        }}
      >
        Click here for Production / Live →
      </a>
    </div>
  );
};

export default DevEnvBanner;
