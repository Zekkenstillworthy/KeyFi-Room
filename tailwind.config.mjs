// tailwind.config.mjs

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // --- HERE IS OUR NEW BRAND THEME ---
      colors: {
        // Based on the CCS Logo
        'brand-maroon': {
          DEFAULT: '#6B0504', // A deep, rich red
          '700': '#6B0504',
          '800': '#580403',
          '900': '#450302',
          'light': '#FDF2F2' // A very light red for backgrounds
        },
        'brand-gold': {
          DEFAULT: '#D97706', // A strong gold/orange
          '500': '#D97706',
          '600': '#B45309',
        },
        
        // We'll keep these for convenience
        teal: { /* ... (teal codes) ... */ },
        emerald: { /* ... (emerald codes) ... */ }
      }
    },
  },
  plugins: [],
};
export default config;