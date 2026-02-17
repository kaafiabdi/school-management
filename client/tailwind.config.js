/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#1E3A8A', // Deep Blue
                secondary: '#3B82F6', // Brighter Blue for accents
                accent: '#EFF6FF', // Very Light Blue for backgrounds
                slate: {
                    50: '#F8FAFC',
                    100: '#F1F5F9',
                    // Keep other slates as default or override if needed for strict grayscale
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
