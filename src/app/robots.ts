import type { MetadataRoute } from 'next';

// AI crawlers, SEO-tool spiders and scrapers — no benefit to this site.
const BLOCKED_BOTS = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'Bytespider',
  'CCBot',
  'Amazonbot',
  'PerplexityBot',
  'SemrushBot',
  'AhrefsBot',
  'DotBot',
  'MJ12bot',
  'Barkrowler',
  'SerpstatBot',
  'ZoominfoBot',
  'PetalBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Admin area is never indexable; /courses? blocks every filtered,
        // searched and sorted catalogue URL (category=, standard=, q=, ...).
        disallow: ['/admin', '/courses?'],
      },
      ...BLOCKED_BOTS.map((bot) => ({
        userAgent: bot,
        disallow: '/',
      })),
    ],
  };
}
