// Public enquiry form client, shared contract with actecal.com.
// Contract: erp-architecture/ENQUIRY_API.openapi.yaml (POST /submit, form_version 1.0).
// The server picks the notification recipient (sales@actecal.com); the browser never chooses it.

export const FORM_ENDPOINT = process.env.REACT_APP_FORM_ENDPOINT || 'https://api-dev.actecal.com/submit';
export const SALES_EMAIL = 'sales@actecal.com';

export const INTERESTS = [
  { value: 'erp', label: 'Actecal ERP' },
  { value: 'accounts', label: 'Actecal Accounts' },
  { value: 'hms', label: 'Actecal HMS' },
  { value: 'spectra', label: 'Actecal Spectra PACS' },
  { value: 'exam-proctor', label: 'Actecal Exam Proctor' },
  { value: 'custom-software', label: 'Custom software development' },
  { value: 'ai', label: 'AI development' },
  { value: 'training', label: 'Training and coding classes' },
  { value: 'investment-partnership', label: 'Investment or strategic partnership' },
  { value: 'other', label: 'Something else' },
] as const;

export type ContactSubmission = {
  form_version: '1.0';
  type: 'contact';
  name: string;
  email: string;
  phone?: string;
  company?: string;
  interest?: string;
  message: string;
  page: '/contact';
  source: 'erp.actecal.com';
};

// RFC 4122 UUID v4. Generated once per submission and reused on retry, so a retry cannot duplicate it.
export function createIdempotencyKey(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// Any 2xx is success; anything else (or a timeout) throws so the form can offer the email fallback.
export async function submitEnquiry(payload: ContactSubmission, idempotencyKey: string, timeoutMs = 15000): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Enquiry endpoint returned HTTP ${response.status}`);
  } finally {
    clearTimeout(timer);
  }
}
