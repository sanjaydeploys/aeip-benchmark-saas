import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: [
    './src/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // -----------------------------------------------------------------------
      // All color tokens reference CSS custom properties defined in tokens.css.
      // NEVER use hardcoded hex/rgb values in source code — ESLint enforces this.
      // -----------------------------------------------------------------------
      colors: {
        // Brand
        primary: {
          50:  'var(--color-primary-50)',
          100: 'var(--color-primary-100)',
          200: 'var(--color-primary-200)',
          300: 'var(--color-primary-300)',
          400: 'var(--color-primary-400)',
          500: 'var(--color-primary-500)',
          600: 'var(--color-primary-600)',
          700: 'var(--color-primary-700)',
          800: 'var(--color-primary-800)',
          900: 'var(--color-primary-900)',
        },
        // Neutral surface
        surface: {
          0:   'var(--color-surface-0)',
          50:  'var(--color-surface-50)',
          100: 'var(--color-surface-100)',
          200: 'var(--color-surface-200)',
          300: 'var(--color-surface-300)',
          800: 'var(--color-surface-800)',
          900: 'var(--color-surface-900)',
        },
        // Semantic
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        error:   'var(--color-error)',
        info:    'var(--color-info)',
        // Text
        'text-primary':   'var(--color-text-primary)',
        'text-secondary': 'var(--color-text-secondary)',
        'text-disabled':  'var(--color-text-disabled)',
        'text-inverse':   'var(--color-text-inverse)',
        // Border
        'border-default': 'var(--color-border-default)',
        'border-strong':  'var(--color-border-strong)',
      },
      spacing: {
        '4xs': 'var(--spacing-4xs)',
        '3xs': 'var(--spacing-3xs)',
        '2xs': 'var(--spacing-2xs)',
        xs:    'var(--spacing-xs)',
        sm:    'var(--spacing-sm)',
        md:    'var(--spacing-md)',
        lg:    'var(--spacing-lg)',
        xl:    'var(--spacing-xl)',
        '2xl': 'var(--spacing-2xl)',
        '3xl': 'var(--spacing-3xl)',
        '4xl': 'var(--spacing-4xl)',
      },
      borderRadius: {
        none: 'var(--radius-none)',
        sm:   'var(--radius-sm)',
        md:   'var(--radius-md)',
        lg:   'var(--radius-lg)',
        xl:   'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        xs:    'var(--shadow-xs)',
        sm:    'var(--shadow-sm)',
        md:    'var(--shadow-md)',
        lg:    'var(--shadow-lg)',
        xl:    'var(--shadow-xl)',
        inner: 'var(--shadow-inner)',
      },
      fontFamily: {
        sans: 'var(--font-sans)',
        mono: 'var(--font-mono)',
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
