const { createGlobPatternsForDependencies } = require('@nx/angular/tailwind');
const { join } = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    join(__dirname, '../../libs/**/*.{html,ts}'),
    join(__dirname, 'src/**/!(*.stories|*.spec).{ts,html}'),
    ...createGlobPatternsForDependencies(__dirname),
  ],
  theme: {
    fontSize: {
      xs: [
        '10px',
        {
          lineHeight: '14px',
        },
      ],
      sm: [
        '12px',
        {
          lineHeight: '16px',
        },
      ],
      base: [
        '14px',
        {
          lineHeight: '20px',
        },
      ],
      lg: [
        '16px',
        {
          lineHeight: '22px',
        },
      ],
      xl: [
        '20px',
        {
          lineHeight: '28px',
        },
      ],
      '2xl': [
        '24px',
        {
          lineHeight: '32px',
        },
      ],
      '3xl': [
        '28px',
        {
          lineHeight: '36px',
        },
      ],
      '4xl': [
        '32px',
        {
          lineHeight: '40px',
        },
      ],
      '5xl': [
        '40px',
        {
          lineHeight: '52px',
        },
      ],
      '6xl': [
        '68px',
        {
          lineHeight: '92px',
        },
      ],
    },
    extend: {
      colors: {
        separator: withOpacity('--sys-color-border-secondary'),
        brand: withOpacity('--sys-color-text-brand'),

        online: withOpacity('--sys-color-text-online'),
        offline: withOpacity('--sys-color-text-offline'),
        inAlarm: withOpacity('--sys-color-text-alarm'),

        critical: withOpacity('--sys-color-text-alarm'),
        serious: withOpacity('--color-serious'),
        caution: withOpacity('--color-caution'),
        normal: withOpacity('--sys-color-text-online'),
        standby: withOpacity('--sys-color-text-idle'),
        off: withOpacity('--sys-color-text-offline'),

        alarm: {
          critical: withOpacity('--sys-color-alarm-critical'),
          major: withOpacity('--sys-color-alarm-major'),
          warning: withOpacity('--sys-color-alarm-warning'),
          minor: withOpacity('--sys-color-alarm-minor'),
          offline: withOpacity('--sys-color-alarm-offline'),
          none: withOpacity('--sys-color-alarm-none'),
        },
      },
      backgroundColor: {
        primary: {
          rest: withOpacity('--sys-color-bg-primary-rest'),
          hover: withOpacity('--sys-color-bg-primary-hover'),
          pressed: withOpacity('--sys-color-bg-primary-pressed'),
          selected: withOpacity('--sys-color-bg-primary-selected'),
        },
        secondary: {
          rest: withOpacity('--sys-color-bg-secondary-rest'),
          hover: withOpacity('--sys-color-bg-secondary-hover'),
          pressed: withOpacity('--sys-color-bg-secondary-pressed'),
          selected: withOpacity('--sys-color-bg-secondary-selected'),
        },
        brand: {
          rest: withOpacity('--sys-color-bg-brand-rest'),
          hover: withOpacity('--sys-color-bg-brand-hover'),
          pressed: withOpacity('--sys-color-bg-brand-pressed'),
          selected: withOpacity('--sys-color-bg-brand-selected'),
          light: withOpacity('--sys-color-bg-brand-light'),
          lighter: withOpacity('--sys-color-bg-brand-lighter'),
        },
        inverse: {
          rest: withOpacity('--sys-color-bg-inverse-rest'),
          darker: withOpacity('--sys-color-bg-inverse-darker'),
          // hover: withOpacity('--sys-color-bg-neutral-inverted-hover'),
          // pressed: withOpacity('--sys-color-bg-neutral-inverted-pressed'),
          // selected: withOpacity('--sys-color-bg-neutral-inverted-selected'),
        },
        status: {
          online: withOpacity('--sys-color-bg-online'),
          offline: withOpacity('--sys-color-bg-offline'),
          idle: withOpacity('--sys-color-bg-idle'),
          alarm: withOpacity('--sys-color-bg-alarm'),
          unknown: withOpacity('--sys-color-bg-unknown'),
          down: withOpacity('--sys-color-bg-down'),
        },
      },
      textColor: {
        primary: withOpacity('--sys-color-text-primary'),
        secondary: withOpacity('--sys-color-text-secondary'),
        tertiary: withOpacity('--sys-color-text-tertiary'),

        brandDark: withOpacity('--sys-color-text-brand-dark'),
        brand: withOpacity('--sys-color-text-brand'),
        brandLight: withOpacity('--sys-color-text-brand-light'),
        brandLighter: withOpacity('--sys-color-text-brand-lighter'),
        onBrand: withOpacity('--sys-color-text-on-brand'),
        inverse: withOpacity('--sys-color-text-inverse'),
        danger: withOpacity('--sys-color-text-danger'),

        status: {
          online: withOpacity('--sys-color-text-online'),
          offline: withOpacity('--sys-color-text-offline'),
          idle: withOpacity('--sys-color-text-idle'),
          alarm: withOpacity('--sys-color-text-alarm'),
          unknown: withOpacity('--sys-color-text-unknown'),
          down: withOpacity('--sys-color-text-down'),
        },
      },
      borderColor: {
        primary: withOpacity('--sys-color-border-primary'),
        secondary: withOpacity('--sys-color-border-secondary'),
        tertiary: withOpacity('--sys-color-border-tertiary'),
        brand: withOpacity('--sys-color-border-brand'),
        onBrand: withOpacity('--sys-color-border-on-brand'),
        danger: withOpacity('--sys-color-border-danger'),
      },
      fontFamily: {
        sans: ['Lato', 'sans-serif'],
      },
      zIndex: {
        '-1': '-1',
      },
      transformOrigin: {
        0: '0%',
      },
    },
  },
  plugins: [],
};

function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`;
    }
    return `rgb(var(${variableName}))`;
  };
}
