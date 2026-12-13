/** @type {import('next').NextConfig} */
// const nextConfig = {
//   /* config options here */
//   cacheComponents: true,
//   partialPrefetching: true,
//   turbopack: {
//     rules: {
//       "*.css": {
//         loaders: ["@tailwindcss/turbopack"],
//         as: "*.css",
//       },
//     },
//   },
// };
const nextConfig = {
  // ...keep your existing settings here
  experimental: {
    // ...keep any existing experimental flags here
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};
export default nextConfig;
