/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                admin: {
                    primary: '#4f46e5', // Indigo 600
                    light: '#e0e7ff',   // Indigo 100
                },
                doctor: {
                    primary: '#059669', // Emerald 600
                    light: '#d1fae5',   // Emerald 100
                },
                patient: {
                    primary: '#0891b2', // Cyan 600
                    light: '#cffafe',   // Cyan 100
                },
                risk: {
                    safe: '#22c55e',    // Green 500
                    warning: '#eab308', // Yellow 500
                    danger: '#ef4444',  // Red 500
                }
            }
        },
    },
    plugins: [],
}
