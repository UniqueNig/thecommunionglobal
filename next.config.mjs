/**
 * The website is exported as plain files (the `out/` folder) and served free by
 * Cloudflare (wrangler.jsonc). There is no Next.js server at run time.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
