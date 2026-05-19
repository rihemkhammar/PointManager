export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        scroll: "scroll 20s linear infinite",
      },
      keyframes: {
        scroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
       colors: {
        'primary-light': 'hsl(var(--primary-light))',
        success: 'hsl(var(--success))',
        error: 'hsl(var(--error))',
        background: 'hsl(var(--background))',
        surface: 'hsl(var(--surface))',
        'text-primary': 'hsl(var(--text-primary))',
        'text-secondary': 'hsl(var(--text-secondary))',
        border: 'hsl(var(--border))',
        'active-bg': 'hsl(var(--active-bg))',
        'active-text': 'hsl(var(--active-text))',
      }
    },
  },
}