/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  presets: [require("nativewind/preset")],
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0891b2', // Cyan 600
        primaryDark: '#06b6d4', // Cyan 400
        
        background: '#ffffff', // Pure White
        backgroundDark: '#0f172a', // Slate 900
        
        surface: '#f1f5f9', // Slate 100
        surfaceDark: '#1e293b', // Slate 800
        
        textMain: '#0f172a', // Slate 900
        textMainDark: '#f8fafc', // Slate 50
        
        textMuted: '#64748b', // Slate 500
        textMutedDark: '#94a3b8', // Slate 400
        
        accent: '#db2777', // Pink 600
        accentDark: '#ec4899', // Pink 500
      },
    },
  },
  plugins: [],
}

