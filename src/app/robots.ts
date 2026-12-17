import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Admin area is never indexable; /courses? blocks every filtered,
      // searched and sorted catalogue URL (category=, standard=, q=, ...).
      disallow: ['/admin', '/courses?'],
    },
  };
}
