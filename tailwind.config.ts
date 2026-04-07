import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", 
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Background utama tetap dipertahankan
        darkBg: '#0a0a0a',
        cardBg: '#141414',
        
        // YGM Gold masuk ke sini
        'ygm-gold': {
          DEFAULT: '#D4AF37', 
          light: '#FDE047',   
          dark: '#B48E2D',    
        }
      },
      // Animasi kilapnya
      keyframes: {
        shine: {
          '100%': { left: '125%' },
        }
      },
      animation: {
        shine: 'shine 1s',
      }
    },
  },
  plugins: [],
};

export default config;