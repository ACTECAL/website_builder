import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import SupportLayout from '../components/SupportLayout';
import { INTERESTS, SALES_EMAIL, createIdempotencyKey, submitEnquiry } from '../services/enquiryApi';
import '../styles/Contact.css';

// Same enquiry API and payload as the actecal.com contact form (source: erp.actecal.com).
// Links can pre-select a topic and plan: /contact?interest=erp&plan=enterprise.

type Values = { name: string; email: string; phone: string; company: string; interest: string; message: string; website: string };
type Field = Exclude<keyof Values, 'website'>;
const EMPTY: Values = { name: '', email: '', phone: '', company: '', interest: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-\s0-9]{7,20}$/;
const ADDRESS = 'Near G.I.C. Gate, Chaughanpata, Almora, Uttarakhand 263601, India';
const MAP_QUERY = encodeURIComponent(`Actecal Private Limited, ${ADDRESS}`);

function validate(values: Values): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Please enter a valid email address.';
  const phone = values.phone.trim();
  if (phone && (!PHONE_RE.test(phone) || phone.replace(/\D/g, '').length < 7)) errors.phone = 'Please enter a valid phone number.';
  const message = values.message.trim();
  if (message.length < 10) errors.message = 'Please tell us a little about what you need (at least 10 characters).';
  else if (message.length > 2000) errors.message = 'Please keep the message under 2,000 characters.';
  return errors;
}

function mailtoHref(values: Values): string {
  const interest = INTERESTS.find((item) => item.value === values.interest);
  const subject = `Enquiry from erp.actecal.com${interest ? `: ${interest.label}` : ''}`;
  const lines = [`Name: ${values.name}`, `Email: ${values.email}`];
  if (values.phone) lines.push(`Phone: ${values.phone}`);
  if (values.company) lines.push(`Company: ${values.company}`);
  lines.push('', values.message);
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export const Contact: React.FC = () => {
  const { search } = useLocation();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [failedValues, setFailedValues] = useState<Values | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Kept after a failure, so retrying cannot create a duplicate enquiry.
  const idempotencyKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const interest = params.get('interest') || '';
    const plan = (params.get('plan') || '').replace(/[^a-z0-9 -]/gi, '').slice(0, 30);
    setValues((current) => ({
      ...current,
      interest: INTERESTS.some((item) => item.value === interest) ? interest : current.interest,
      message: plan && !current.message ? `I'd like to discuss the ${plan} plan.` : current.message,
    }));
  }, [search]);

  function update(event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name as Field]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[name as Field];
        return next;
      });
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      (formRef.current?.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }
    // A filled honeypot means a bot: show success without sending.
    if (values.website) {
      setStatus('sent');
      return;
    }
    setStatus('sending');
    const optional = (value: string) => (value.trim() ? value.trim() : undefined);
    idempotencyKeyRef.current = idempotencyKeyRef.current || createIdempotencyKey();
    try {
      await submitEnquiry(
        {
          form_version: '1.0',
          type: 'contact',
          name: values.name.trim(),
          email: values.email.trim(),
          phone: optional(values.phone),
          company: optional(values.company),
          interest: optional(values.interest),
          message: values.message.trim(),
          page: '/contact',
          source: 'erp.actecal.com',
        },
        idempotencyKeyRef.current,
      );
      idempotencyKeyRef.current = null;
      setFailedValues(null);
      setValues(EMPTY);
      setStatus('sent');
    } catch {
      setFailedValues(values);
      setStatus('failed');
    }
  }

  const fieldProps = (name: Field) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange: update,
    className: 'contact-input',
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });
  const fieldError = (name: Field) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null;

  return (
    <SupportLayout
      title="Contact"
      intro="Questions about plans, a demo with your own data, or a custom build: tell us what you need and the Actecal team will reply within one business day."
    >
      <div className="contact-grid">
        <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate>
          <div className="form-row">
            <div className="form-field-group">
              <label htmlFor="contact-name" className="form-field-label">
                Full name <span aria-hidden="true">*</span>
              </label>
              <input type="text" autoComplete="name" maxLength={100} aria-required="true" placeholder="Your name" {...fieldProps('name')} />
              {fieldError('name')}
            </div>
            <div className="form-field-group">
              <label htmlFor="contact-email" className="form-field-label">
                Work email <span aria-hidden="true">*</span>
              </label>
              <input type="email" inputMode="email" autoComplete="email" maxLength={254} aria-required="true" placeholder="you@company.com" {...fieldProps('email')} />
              {fieldError('email')}
            </div>
          </div>
          <div className="form-row">
            <div className="form-field-group">
              <label htmlFor="contact-phone" className="form-field-label">
                Phone
              </label>
              <input type="tel" inputMode="tel" autoComplete="tel" maxLength={20} placeholder="+91" {...fieldProps('phone')} />
              {fieldError('phone')}
            </div>
            <div className="form-field-group">
              <label htmlFor="contact-company" className="form-field-label">
                Organisation
              </label>
              <input type="text" autoComplete="organization" maxLength={150} {...fieldProps('company')} />
            </div>
          </div>
          <div className="form-field-group">
            <label htmlFor="contact-interest" className="form-field-label">
              Interested in
            </label>
            <select {...fieldProps('interest')}>
              <option value="">Choose a topic</option>
              {INTERESTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field-group">
            <label htmlFor="contact-message" className="form-field-label">
              How can we help? <span aria-hidden="true">*</span>
            </label>
            <textarea rows={6} maxLength={2000} aria-required="true" placeholder="Share a bit about your question or project" {...fieldProps('message')} className="contact-input contact-textarea" />
            {fieldError('message')}
          </div>
          {/* Honeypot: hidden from people and assistive tech, filled in by bots. */}
          <div className="contact-honeypot" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-send" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <span className="follow-up-text">We reply within one business day.</span>
          </div>
          <div aria-live="polite">
            {status === 'sent' && <p className="status-message success">Thank you. Your message has reached our team, and we will get back to you soon.</p>}
            {status === 'failed' && failedValues && (
              <p className="status-message error">
                We couldn’t send your message just now. Please try again, or{' '}
                <a href={mailtoHref(failedValues)}>email it to {SALES_EMAIL}</a>.
              </p>
            )}
          </div>
        </form>

        <div className="channels-column">
          <div className="contact-card">
            <div>
              <p className="card-header-label">Contact channels</p>
              <h3 className="card-title">Talk to the Actecal team</h3>
            </div>
            <div className="channels-list">
              <div className="channel-item">
                <span className="channel-label">Email</span>
                <a className="channel-value" href={`mailto:${SALES_EMAIL}`}>
                  {SALES_EMAIL}
                </a>
              </div>
              <div className="channel-item">
                <span className="channel-label">Phone</span>
                <a className="channel-value" href="tel:+919833463186">
                  +91 98334 63186
                </a>
              </div>
              <div className="channel-item">
                <span className="channel-label">Office</span>
                <strong className="channel-value">Actecal Private Limited, {ADDRESS}</strong>
              </div>
            </div>
            <div className="card-actions">
              <a href="https://actecal.com/products" className="btn-outline btn-outline-orange">
                Explore products
              </a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`} target="_blank" rel="noopener noreferrer" className="btn-outline btn-outline-green">
                Get directions
              </a>
            </div>
          </div>

          <div className="map-container">
            <iframe
              title="Actecal office in Almora on Google Maps"
              src={`https://maps.google.com/maps?q=${MAP_QUERY}&z=15&ie=UTF8&iwloc=&output=embed`}
              width="100%"
              height="320"
              className="map-iframe"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </SupportLayout>
  );
};
