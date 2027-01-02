import type { NextConfig } from 'next';

const ICON_CACHE = 'public, max-age=604800, stale-while-revalidate=2592000';

const nextConfig: NextConfig = {
    output: 'standalone',
    images: {
        // Icons are already small, see scripts/shrink-icons.mjs
        unoptimized: true,
    },
    // Files that the cards for links read by name, see lib/cards/renderCard.tsx
    outputFileTracingIncludes: {
        '/cards/**': [
            './app/styles/tokens.css',
            './lib/cards/fonts/*.ttf',
            './public/new_logo.png',
            './public/{gameimages,pvmstats,roles,skills,titles}/*.png',
        ],
    },
    async headers() {
        return [
            {
                // By default browsers ask about every icon again on each visit
                source: '/:dir(art|gameimages|pvmstats|roles|skills|titles|upgrades)/:file*',
                headers: [{ key: 'Cache-Control', value: ICON_CACHE }],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: '/(.*)',
                destination: 'https://idleclanshub.vercel.app/:1',
                permanent: true,
                has: [
                    {
                        type: 'host',
                        value: 'idleclansfinder.vercel.app',
                    },
                ],
            },
            {
                source: '/(.*)',
                destination: 'https://idleclanshub.vercel.app/:1',
                permanent: true,
                has: [
                    {
                        type: 'host',
                        value: 'icfinder.vercel.app',
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
