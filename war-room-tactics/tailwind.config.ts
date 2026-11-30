import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/client/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'war-bg': '#0B0F17',
        'war-panel': '#131926',
        'war-border': '#1E2A3A',
        'vanguard': '#00F0FF',
        'syndicate': '#FF2A4B',
        'shadow': '#FFB800',
        'hud-green': '#00FF88',
        'hud-dim': '#3A4A5C',
      },
      fontFamily: {
        tactical: ['"Rajdhani"', '"Exo 2"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'holo': '0 0 20px rgba(0, 240, 255, 0.15), inset 0 0 20px rgba(0, 240, 255, 0.05)',
        'holo-red': '0 0 20px rgba(255, 42, 75, 0.15), inset 0 0 20px rgba(255, 42, 75, 0.05)',
        'holo-amber': '0 0 20px rgba(255, 184, 0, 0.15), inset 0 0 20px rgba(255, 184, 0, 0.05)',
      },
      animation: {
        'scanline': 'scanline 4s linear infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
