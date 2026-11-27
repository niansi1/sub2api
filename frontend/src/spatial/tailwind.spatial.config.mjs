import upstreamConfig from '../../tailwind.config.js'

/**
 * Spatial Liquid Glass Tailwind configuration.
 * Extends upstream `tailwind.config.js` via `presets` so upstream changes merge with zero conflicts,
 * while converting `primary` and `dark` palettes + shadows/gradients into live CSS-variable optical tokens.
 */
export default {
  presets: [upstreamConfig],
  content: upstreamConfig.content,
  darkMode: upstreamConfig.darkMode || 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: 'rgb(var(--color-primary-50) / <alpha-value>)',
          100: 'rgb(var(--color-primary-100) / <alpha-value>)',
          200: 'rgb(var(--color-primary-200) / <alpha-value>)',
          300: 'rgb(var(--color-primary-300) / <alpha-value>)',
          400: 'rgb(var(--color-primary-400) / <alpha-value>)',
          500: 'rgb(var(--color-primary-500) / <alpha-value>)',
          600: 'rgb(var(--color-primary-600) / <alpha-value>)',
          700: 'rgb(var(--color-primary-700) / <alpha-value>)',
          800: 'rgb(var(--color-primary-800) / <alpha-value>)',
          900: 'rgb(var(--color-primary-900) / <alpha-value>)',
          950: 'rgb(var(--color-primary-950) / <alpha-value>)'
        },
        dark: {
          50: 'rgb(var(--color-dark-50) / <alpha-value>)',
          100: 'rgb(var(--color-dark-100) / <alpha-value>)',
          200: 'rgb(var(--color-dark-200) / <alpha-value>)',
          300: 'rgb(var(--color-dark-300) / <alpha-value>)',
          400: 'rgb(var(--color-dark-400) / <alpha-value>)',
          500: 'rgb(var(--color-dark-500) / <alpha-value>)',
          600: 'rgb(var(--color-dark-600) / <alpha-value>)',
          700: 'rgb(var(--color-dark-700) / <alpha-value>)',
          800: 'rgb(var(--color-dark-800) / <alpha-value>)',
          900: 'rgb(var(--color-dark-900) / <alpha-value>)',
          950: 'rgb(var(--color-dark-950) / <alpha-value>)'
        }
      },
      boxShadow: {
        glow: '0 0 22px rgb(var(--color-primary-500) / 0.34)',
        'glow-lg': '0 0 42px rgb(var(--color-primary-500) / 0.44)'
      },
      backgroundImage: {
        'gradient-primary':
          'linear-gradient(135deg, rgb(var(--color-primary-400)) 0%, rgb(var(--color-primary-600)) 100%)',
        'mesh-gradient':
          'radial-gradient(at 40% 20%, rgb(var(--lg-accent-rgb) / 0.16) 0px, transparent 50%), radial-gradient(at 80% 0%, rgb(var(--lg-accent-2-rgb) / 0.12) 0px, transparent 50%), radial-gradient(at 0% 50%, rgb(var(--lg-accent-3-rgb) / 0.1) 0px, transparent 50%)'
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 20px rgb(var(--color-primary-500) / 0.28)' },
          '100%': { boxShadow: '0 0 32px rgb(var(--color-primary-500) / 0.48)' }
        }
      }
    }
  }
}
