/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx}', './index.html'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ReportIncident palette
        primary: '#1E3A8A',
        secondary: '#10B981',
        'background-light': '#F3F4F6',
        'background-dark': '#111827',
        'card-light': '#FFFFFF',
        'card-dark': '#1F2937',
        'text-light': '#1F2937',
        'text-dark': '#F9FAFB',
        'text-muted-light': '#6B7280',
        'text-muted-dark': '#9CA3AF',
        'border-light': '#E5E7EB',
        'border-dark': '#374151',
        // Home palette
        navy: '#1B2A4A',
        'navy-dark': '#0F172A',
        teal: '#0D7377',
        amber: '#D4860A',
      },
      fontFamily: {
        display: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};