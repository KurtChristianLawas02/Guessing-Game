module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#8B5CF6',
        secondary: '#EC4899',
        accent: '#F59E0B',
        dark: '#0F172A',
        darkGray: '#1E293B',
        lightGray: '#F8FAFC',
      },
      backgroundImage: {
        gradient: 'linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%)',
        gradientDark: 'linear-gradient(135deg, #1e1b4b 0%, #3f0f64 100%)',
      },
      boxShadow: {
        glow: '0 0 30px rgba(139, 92, 246, 0.3)',
        glowPink: '0 0 30px rgba(236, 72, 153, 0.3)',
      },
    },
  },
  plugins: [],
}
