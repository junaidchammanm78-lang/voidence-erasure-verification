/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          bg: "#08090B",
          secondary: "#101216",
          sidebar: "#0C0E12",
          card: "#14171C",
          surface: "#1B1F25",
          border: "#292E35",
          text: "#F5F6F7",
          subtext: "#A3A9B2",
          muted: "#727985",
          white: "#FFFFFF",
          silver: "#C8CDD4",
          // Restrained semantic indicators
          verified: "#10B981",
          warning: "#F59E0B",
          residual: "#EF4444",
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'void-card': '0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.7)',
        'void-elevated': '0 1px 0 0 rgba(255, 255, 255, 0.07) inset, 0 20px 48px -16px rgba(0, 0, 0, 0.85)',
      },
      animation: {
        'subtle-pulse': 'pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
