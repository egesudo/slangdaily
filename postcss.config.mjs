// Tailwind runs through PostCSS so both webpack (production build, required by Serwist) and Turbopack (dev) process it.
const config = { plugins: { "@tailwindcss/postcss": {} } };
export default config;
