import type { NextConfig } from "next";

// Every page is built in advance as plain HTML (npm run build writes them to /out), so any web host can serve the site.
const config: NextConfig = { output: "export", images: { unoptimized: true }, turbopack: { root: __dirname } };
export default config;
