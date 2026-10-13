import { posts } from '../pages/blogData';

export type SiteDoc = {
  title: string;
  path: string;
  category: string;
  description?: string;
  tags?: string[];
};

// Pages that exist on this site, plus the product pages on actecal.com. Keep in sync with App.tsx routes.
const baseDocs: SiteDoc[] = [
  { title: 'Get started', path: '/get-started', category: 'Onboarding', description: 'Choose ERP, HMS or Exam Proctor, pick modules and launch your workspace.', tags: ['signup', 'trial', 'workspace'] },
  { title: 'Pricing', path: '/pricing', category: 'Plans', description: 'Plans and subscriptions.', tags: ['price', 'plans', 'billing'] },
  { title: 'Security', path: '/security', category: 'Platform', description: 'How the platform protects your data.', tags: ['security', 'database', 'sign-in'] },
  { title: 'Features', path: '/features', category: 'Platform', description: 'What the platform does.' },
  { title: 'About Actecal', path: '/about', category: 'Company', description: 'Who builds the platform.' },
  { title: 'Careers', path: '/careers', category: 'Company', description: 'Work with Actecal.' },
  { title: 'Contact', path: '/contact', category: 'Support', description: 'Talk to our team.', tags: ['sales', 'demo', 'support'] },
  { title: 'Documentation', path: '/docs', category: 'Learn', description: 'Technical documentation and references.', tags: ['api', 'guide', 'reference'] },
  { title: 'Help Center', path: '/help-center', category: 'Support', description: 'Knowledge base and FAQs.' },
  { title: 'API Reference', path: '/api-reference', category: 'Develop', description: 'API endpoints and examples.', tags: ['api', 'reference'] },
  { title: 'Status', path: '/status', category: 'Support', description: 'System uptime and incidents.' },
  { title: 'Blog', path: '/blog', category: 'Learn', description: 'All blog posts.' },
  { title: 'Actecal ERP', path: 'https://actecal.com/products/erp', category: 'Product', description: 'Cloud ERP for manufacturers and traders.', tags: ['erp', 'inventory', 'gst', 'mcp', 'ai agents'] },
  { title: 'Actecal Accounts', path: 'https://actecal.com/products/accounts', category: 'Product', description: 'GST accounting software.', tags: ['accounting', 'gst', 'tds'] },
  { title: 'Actecal HMS', path: 'https://actecal.com/products/hms', category: 'Product', description: 'Hospital management software with ABHA.', tags: ['hospital', 'opd', 'ipd', 'abha'] },
  { title: 'Actecal Spectra', path: 'https://actecal.com/products/spectra-pacs', category: 'Product', description: 'Cloud PACS and DICOM viewer.', tags: ['pacs', 'dicom', 'radiology'] },
  { title: 'Actecal Exam Proctor', path: 'https://actecal.com/products/exam-proctor', category: 'Product', description: 'Secure computer-based exams.', tags: ['exam', 'proctoring', 'test'] },
];

const blogDocs: SiteDoc[] = posts.map(p => ({
  title: p.title,
  path: `/blog/${p.slug}`,
  category: `Blog • ${p.category}`,
  description: p.summary,
  tags: ['blog', 'article', p.category]
}));

export const siteIndex: SiteDoc[] = [...baseDocs, ...blogDocs];

export function searchSite(query: string): Array<{ doc: SiteDoc; score: number }> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = siteIndex.map(doc => {
    let score = 0;
    for (const t of tokens) {
      if (doc.title.toLowerCase().includes(t)) score += 3;
      if ((doc.description ?? '').toLowerCase().includes(t)) score += 2;
      if ((doc.category ?? '').toLowerCase().includes(t)) score += 1;
      if ((doc.tags ?? []).some(tag => tag.toLowerCase().includes(t))) score += 2;
      if (doc.path.toLowerCase().includes(t)) score += 1;
    }
    // small boost for exact phrase in title
    if (doc.title.toLowerCase().includes(q)) score += 2;
    return { doc, score };
  });
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

