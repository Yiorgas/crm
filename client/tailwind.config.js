/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Enable class-based dark mode
    theme: {
        extend: {
            zIndex: {
                'header': '30',
                'overlay': '35',
                'sidebar': '40',
                'dropdown': '45',
                'modal': '50',
                'modal-nested': '60',
                'toast': '100',
            },
            colors: {
                'content-bg': '#F8FAFC', // Light gray background for main content area
                'card-bg': '#FFFFFF',    // White background for cards
                'text-main': '#1E293B',  // Dark slate for primary text (good contrast)
                'text-secondary': '#64748B', // Medium slate for secondary text
                'teal-custom': 'hsl(var(--color-accent))',         // DYNAMIC BRAND COLOR
                'teal-hover': 'hsl(var(--color-accent-hover))',   // DYNAMIC BRAND HOVER
                'online-bg': 'rgba(1, 118, 211, 0.15)', // Blue based for online status
                'online-text': '#0176d3',             // Blue based for online status text
                // Accent palette for swatches
                'blue-600': 'hsl(224 82% 56%)',
                'purple-600': 'hsl(273 80% 56%)',
                'red-600': 'hsl(0 72% 51%)',
                'green-600': 'hsl(142 76% 36%)',
                // Button Dark
                'button-dark-bg': '#374151', // gray-700
                'button-dark-hover-bg': '#1F2937', // gray-800

                // Dark Theme Palette
                dark: {
                    'content-bg': '#0F172A', // slate-900
                    'card-bg': '#1E293B',    // slate-800
                    'text-main': '#E2E8F0',  // slate-200
                    'text-secondary': '#94A3B8', // slate-400
                    'border': '#334155', // slate-700
                    'hover-bg': '#334155', // slate-700
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
        }
    },
    plugins: [],
}
