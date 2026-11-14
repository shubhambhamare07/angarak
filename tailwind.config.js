/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mars: {
          accent: '#C94726',
          orange: '#E36B45',
          secondary: '#D98A69',
          light: '#FDF4F0',
          hover: '#B53C1D',
        },
        surface: {
          white: '#FFFFFF',
          subtle: '#FAFAFA',
          elevated: '#F7F8FA',
          card: '#F2F4F7',
        },
        border: {
          subtle: '#EAEAEA',
          light: '#E6E6E6',
        },
        text: {
          primary: '#111111',
          secondary: '#666666',
          muted: '#858585',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"SF Pro Display"', 'Inter', 'sans-serif'],
        display: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.06)',
        'elevated': '0 10px 30px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
};

