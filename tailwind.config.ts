/**
 * Tailwind CSS configuration file
 * Defines custom theme, colors, animations, and plugins
 * Configures the design system for the application
 */

import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
    // Enable dark mode using class strategy
    darkMode: ["class"],
    // Define content paths for Tailwind to scan
    content: [
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            // Colors map directly to the CSS variables in app/globals.css
            // (they are hex/oklch values, so they must not be wrapped in hsl())
            colors: {
                // Apple-style palette (see :root in app/globals.css)
                canvas: 'var(--canvas)',
                surface: 'var(--surface)',
                ink: {
                    DEFAULT: 'var(--ink)',
                    secondary: 'var(--ink-secondary)',
                    tertiary: 'var(--ink-tertiary)',
                },
                brand: {
                    DEFAULT: 'var(--brand)',
                    hover: 'var(--brand-hover)',
                    link: 'var(--brand-link)',
                },
                hairline: 'var(--hairline)',
                background: 'var(--background)',
                foreground: 'var(--foreground)',
                // Brand call-to-action colors
                cta: 'var(--cta)',
                'cta-gold': 'var(--cta-gold)',
                // Card component colors
                card: {
                    DEFAULT: 'var(--card)',
                    foreground: 'var(--card-foreground)'
                },
                // Popover component colors
                popover: {
                    DEFAULT: 'var(--popover)',
                    foreground: 'var(--popover-foreground)'
                },
                // Primary brand colors
                primary: {
                    DEFAULT: 'var(--primary)',
                    foreground: 'var(--primary-foreground)'
                },
                // Secondary brand colors
                secondary: {
                    DEFAULT: 'var(--secondary)',
                    foreground: 'var(--secondary-foreground)'
                },
                // Muted/disabled state colors
                muted: {
                    DEFAULT: 'var(--muted)',
                    foreground: 'var(--muted-foreground)'
                },
                // Accent colors for highlights
                accent: {
                    DEFAULT: 'var(--accent)',
                    foreground: 'var(--accent-foreground)'
                },
                // Destructive/error state colors
                destructive: {
                    DEFAULT: 'var(--destructive)',
                    foreground: 'var(--destructive-foreground)'
                },
                // Border and input colors
                border: 'var(--border)',
                input: 'var(--input)',
                ring: 'var(--ring)',
            },
            // Custom border radius values
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)',
                '4xl': '2rem',
                card: '22px',
            },
            // Min-width breakpoints used as `min-lg:`, `min-md:`, `min-2xl:`
            screens: {
                'min-md': '768px',
                'min-lg': '1024px',
                'min-2xl': '1536px',
            },
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', 'var(--font-inter)', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
            },
            // Custom animation keyframes
            keyframes: {
                // Accordion animations
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' }
                }
            },
            // Animation duration and timing functions
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out'
            }
        }
    },
    // Add animation plugin for smooth transitions
    plugins: [tailwindcssAnimate],
} satisfies Config;
