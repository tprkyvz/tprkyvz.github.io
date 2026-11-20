import type { MetadataRoute } from 'next';
import { getAllPostIds } from '@/lib/posts';

// Required for `output: 'export'` (static export)
export const dynamic = 'force-static';

const BASE_URL = 'https://toprakyavuz.xyz';

const staticPaths = [
    '/',
    '/blog/',
    '/muhayyer-yazilar/',
    '/kitaplar/',
    '/deneyler/',
    '/deneyler/xor/',
    '/hakkimda/',
    '/cv/',
    '/contact/',
];

export default function sitemap(): MetadataRoute.Sitemap {
    const blogPaths = getAllPostIds('blog').map(({ params }) => `/blog/${params.slug}/`);
    const bookPaths = getAllPostIds('books').map(({ params }) => `/kitaplar/${params.slug}/`);
    const muhayyerPaths = getAllPostIds('muhayyer').map(({ params }) => `/muhayyer-yazilar/${params.slug}/`);

    return [...staticPaths, ...blogPaths, ...bookPaths, ...muhayyerPaths].map((path) => ({
        url: `${BASE_URL}${path}`,
    }));
}
