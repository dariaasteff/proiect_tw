/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        midnight: '#0f172a',
        indigoAcademic: '#312e81',
        skySoft: '#e0f2fe',
      },
      boxShadow: {
        panel: '0 12px 50px -22px rgba(15, 23, 42, 0.35)',
      },
      backgroundImage: {
        'academic-gradient': 'radial-gradient(circle at 20% 20%, rgba(49,46,129,0.08), transparent 32%), radial-gradient(circle at 80% 0%, rgba(56,189,248,0.08), transparent 28%), linear-gradient(135deg, #f8fafc 0%, #eef2ff 50%, #e0f2fe 100%)',
      },
    },
  },
  plugins: [],
};
