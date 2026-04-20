/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 温暖活力配色方案
        coral: {
          50: '#fff5f5',
          100: '#ffe3e3',
          200: '#ffc9c9',
          300: '#ffa8a8',
          400: '#ff8787',
          500: '#ff6b6b', // 主色：珊瑚橙
          600: '#fa5252',
          700: '#f03e3e',
          800: '#e03131',
          900: '#d9480f',
        },
        sky: {
          50: '#e7f5ff',
          100: '#d0ebff',
          200: '#a5d8ff',
          300: '#74c0fc',
          400: '#4dabf7',
          500: '#339af0',
          600: '#228be6',
          700: '#1c7ed6',
          800: '#1971c2',
          900: '#1864ab',
        },
        // 天空蓝
        azure: {
          400: '#4ECDC4', // 主色：天空蓝
          500: '#45b7af',
          600: '#3da9a2',
        },
        // 活力黄
        vibrant: {
          yellow: '#FFE66D', // 辅助色：活力黄
          green: '#95E1D3',
          orange: '#F38181',
        },
        // 深紫
        deep: {
          purple: '#6B5B95', // 辅助色：深紫
          blue: '#2C3E50',
        },
        // 背景色
        bg: {
          dark: '#1a1a2e',
          primary: '#16213e',
          secondary: '#0f3460',
          card: '#1e1e3f',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'gradient': 'gradient 8s ease infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        gradient: {
          '0%, 100%': {
            'background-size': '200% 200%',
            'background-position': 'left center'
          },
          '50%': {
            'background-size': '200% 200%',
            'background-position': 'right center'
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          'from': { boxShadow: '0 0 10px #ff6b6b, 0 0 20px #ff6b6b' },
          'to': { boxShadow: '0 0 20px #4ecdc4, 0 0 30px #4ecdc4' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(var(--tw-gradient-stops))',
        'gradient-hero': 'linear-gradient(135deg, #ff6b6b 0%, #4ecdc4 50%, #6b5b95 100%)',
        'gradient-card': 'linear-gradient(135deg, rgba(255,107,107,0.1) 0%, rgba(78,205,196,0.1) 100%)',
      },
    },
  },
  plugins: [],
}
