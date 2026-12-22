/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                canvas: token('canvas'),
                surface: token('surface'),
                'surface-2': token('surface-2'),
                line: token('line'),
                ink: token('ink'),
                muted: token('muted'),
                cocoa: token('cocoa'),
                caramel: token('caramel'),
                gold: token('gold'),
                berry: token('berry'),
                mint: token('mint'),
                danger: token('danger'),
                sidebar: token('sidebar'),
                'sidebar-2': token('sidebar-2'),
                'sidebar-ink': token('sidebar-ink'),
                // legacy aliases so existing classes keep working
                background: token('canvas'),
                "text-primary": token('ink'),
                "text-secondary": token('muted'),
                "accent-primary": token('caramel'),
                "accent-secondary": token('gold'),
                "border-color": token('line'),
                "card-bg": token('surface'),
                "hover-bg": token('surface-2'),
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
                display: ['Fraunces', 'Georgia', 'serif'],
            },
            boxShadow: {
                card: '0 1px 2px rgb(43 26 18 / 0.04), 0 4px 16px -4px rgb(43 26 18 / 0.08)',
                lift: '0 12px 32px -8px rgb(43 26 18 / 0.18)',
                glow: '0 6px 20px -4px rgb(181 112 43 / 0.45)',
            },
            backgroundImage: {
                'gold-glow': 'linear-gradient(135deg, rgb(var(--c-gold)), rgb(var(--c-caramel)))',
                'cocoa-hero': 'radial-gradient(ellipse at 20% 0%, #5A3320 0%, #2B1A12 55%, #1A0F0A 100%)',
            },
            keyframes: {
                fadeInUp: {
                    '0%': { opacity: '0', transform: 'translateY(8px)' },
                    '100%': { opacity: '1', transform: 'none' },
                },
            },
            animation: { 'fade-in-up': 'fadeInUp .4s ease-out both' },
        },
    },
    plugins: [],
}
