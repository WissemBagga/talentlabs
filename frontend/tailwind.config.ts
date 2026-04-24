import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: '#F8F9FA',
        card: '#FFFFFF',
        border: '#E5E7EB',
        ink: {
          900: '#0A0A0A',
          600: '#4B5563',
          500: '#6B7280',
          400: '#9CA3AF',
        },
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1E40AF',
          soft: '#EFF6FF',
        },
      },
      borderRadius: {
        card: '12px',
      },
    },
  },
  plugins: [],
} satisfies Config
