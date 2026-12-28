/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // PULSE dark-first palette
        background: "#0B0F19",
        foreground: "#F9FAFB",
        sidebar: "#111827",
        card: "#161F2E",
        "card-foreground": "#F9FAFB",
        popover: "#161F2E",
        "popover-foreground": "#F9FAFB",
        primary: {
          DEFAULT: "#7C3AED",
          foreground: "#FFFFFF",
          hover: "#6D28D9",
        },
        secondary: {
          DEFAULT: "#22D3EE",
          foreground: "#0B0F19",
        },
        positive: "#34D399",
        success: "#22C55E",
        warning: "#FBBF24",
        muted: {
          DEFAULT: "#94A3B8",
          foreground: "#94A3B8",
        },
        text: "#F9FAFB",
        border: "#273044",
        input: "#273044",
        ring: "#7C3AED",
        surface: "#1E293B",
        accent: {
          DEFAULT: "#1E293B",
          foreground: "#F9FAFB",
          hover: "#273044",
        },
        destructive: {
          DEFAULT: "#EF4444",
          foreground: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'scale-in': 'scaleIn 0.3s ease-out forwards',
        'pulse-glow': 'pulseGlow 2s infinite ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(139, 92, 246, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(139, 92, 246, 0)' },
        },
      },
    },
  },
  plugins: [],
}
