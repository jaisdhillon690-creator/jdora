// Create-with-AI: the magic-prompt flow.
// The seller asks ChatGPT / Claude / JDORA AI for a store description,
// copies the answer, pastes it here, and JDORA parses it into a store draft.
// No AI API key is needed for v1 — this is the honest copy-paste flow.

export const MAGIC_PROMPT =
  'Describe my business for a website builder: what I sell, who it\'s for, the feeling of my brand, and 3 collection names. Keep it under 120 words.';

// Parse a pasted AI answer into { name, tagline, niche, collections[] }.
// Heuristics: first short line = store name; a line with "collection"
// or a short list = collections; otherwise fall back to sensible defaults.
export function parseAiAnswer(text) {
  const lines = (text || '')
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((l) => l.length > 1);

  const draft = { name: '', tagline: '', niche: '', collections: [] };
  if (!lines.length) return draft;

  // Store name: first line, trimmed to 60 chars.
  draft.name = lines[0].replace(/["']/g, '').slice(0, 60);

  // Niche: look for "sell(s) / sells / shop / store" phrasing, else second line.
  const sellLine = lines.find((l) => /sell|shop|store|boutique|brand/i.test(l));
  draft.tagline = (sellLine || lines[1] || '').slice(0, 140);
  const nicheMatch = (sellLine || '').match(/(?:sell|sells|selling)\s+([^.,;]+)/i);
  draft.niche = nicheMatch ? nicheMatch[1].trim().slice(0, 60) : '';

  // Collections: lines after a "collection" line, or short noun lines.
  const collIdx = lines.findIndex((l) => /collection/i.test(l));
  const candidates = collIdx >= 0 ? lines.slice(collIdx + 1) : lines.slice(1);
  draft.collections = candidates
    .filter((l) => l.length <= 40 && !/http|www|price|\$/i.test(l))
    .slice(0, 3)
    .map((l) => l.replace(/[:.,]$/, '').trim());
  while (draft.collections.length < 3) {
    draft.collections.push(['New Arrivals', 'Bestsellers', 'Essentials'][draft.collections.length]);
  }
  return draft;
}

export const TEMPLATES = [
  { key: 'boutique', name: 'Boutique', blurb: 'Warm and welcoming, for fashion and lifestyle stores.', bg: '#e8dcc8', accent: '#3b2a1e' },
  { key: 'mono', name: 'Mono', blurb: 'Clean black and white, for modern minimal brands.', bg: '#f2f2f2', accent: '#111111' },
  { key: 'taupe', name: 'Taupe', blurb: 'Soft taupe and cream, calm and elegant.', bg: '#d8cbb8', accent: '#4a3f35' },
  { key: 'cocoa', name: 'Cocoa', blurb: 'Rich cocoa brown, premium and warm.', bg: '#6b4a2f', accent: '#f5ead9' },
  { key: 'sand', name: 'Sand', blurb: 'Light sand tones, easy on the eyes.', bg: '#efe6d4', accent: '#2e2118' },
  { key: 'classic', name: 'Classic', blurb: 'Timeless and simple, for any kind of shop.', bg: '#ffffff', accent: '#1a1a1a' },
];

export const BUSINESS_NAMES = [
  'Fashion', 'Beauty', 'Food & Drink', 'Home & Living', 'Jewellery', 'Bags',
  'Shoes', 'Skincare', 'Hair', 'Fitness', 'Toys', 'Books', 'Electronics',
  'Handmade', 'Bakery', 'Coffee', 'Plants', 'Art', 'Photography', 'Services',
];

export const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80',
];
