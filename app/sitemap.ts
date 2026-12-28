import type { MetadataRoute } from 'next';
import { CALCULATORS, CATEGORIES_META } from '@/lib/registry';
import { TRADING_TOOLS } from '@/lib/trading/registry';

const BASE_URL = 'https://www.mycalculator.xyz';

// Fixed dates for pages that do not change on every deploy
const SITE_LAUNCH_DATE = new Date('2026-08-30T00:00:00.000Z');
const UPDATED_OCT_DATE = new Date('2026-10-07T00:00:00.000Z');

function parseLastUpdated(value?: string, fallback: Date = UPDATED_OCT_DATE): Date {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const sitemapMap = new Map<string, MetadataRoute.Sitemap[number]>();

  // 1. Static & Dedicated Pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: UPDATED_OCT_DATE, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/calculators`, lastModified: UPDATED_OCT_DATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/trading`, lastModified: UPDATED_OCT_DATE, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/guides/intraday-profit-and-loss-calculator-guide`, lastModified: UPDATED_OCT_DATE, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/about`, lastModified: SITE_LAUNCH_DATE, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${BASE_URL}/contact`, lastModified: SITE_LAUNCH_DATE, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${BASE_URL}/privacy`, lastModified: SITE_LAUNCH_DATE, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/terms`, lastModified: SITE_LAUNCH_DATE, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/disclaimer`, lastModified: SITE_LAUNCH_DATE, changeFrequency: 'yearly', priority: 0.4 },
  ];

  staticPages.forEach((page) => {
    sitemapMap.set(page.url, page);
  });

  // 2. Categories
  Object.keys(CATEGORIES_META).forEach((cat) => {
    const url = `${BASE_URL}/calculators/${cat}`;
    if (!sitemapMap.has(url)) {
      sitemapMap.set(url, {
        url,
        lastModified: UPDATED_OCT_DATE,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  });

  // 3. Standard Calculators (uses real lastUpdated when available)
  CALCULATORS.forEach((calc) => {
    const cleanSlug = calc.slug.replace(/^\//, '').trim();
    const fullUrl = `${BASE_URL}/calculators/${cleanSlug}`;
    if (!sitemapMap.has(fullUrl)) {
      sitemapMap.set(fullUrl, {
        url: fullUrl,
        lastModified: parseLastUpdated(calc.lastUpdated, UPDATED_OCT_DATE),
        changeFrequency: 'monthly',
        priority: calc.popular ? 0.85 : 0.8,
      });
    }
  });

  // 4. Trading Calculators
  TRADING_TOOLS.forEach((tool) => {
    const cleanSlug = tool.slug.replace(/^\//, '').trim();
    const fullUrl = `${BASE_URL}/trading/${cleanSlug}`;
    if (!sitemapMap.has(fullUrl)) {
      sitemapMap.set(fullUrl, {
        url: fullUrl,
        lastModified: UPDATED_OCT_DATE,
        changeFrequency: 'monthly',
        priority: tool.popular ? 0.85 : 0.8,
      });
    }
  });

  return Array.from(sitemapMap.values());
}
