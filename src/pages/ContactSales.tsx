import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Sales enquiries use the same form and API as /contact. The plan (from Pricing) pre-fills the message.
export const ContactSales: React.FC = () => {
  const params = new URLSearchParams(useLocation().search);
  const plan = params.get('plan');
  const query = new URLSearchParams({ interest: params.get('interest') || 'erp', ...(plan ? { plan } : {}) });
  return <Navigate to={`/contact?${query.toString()}`} replace />;
};
