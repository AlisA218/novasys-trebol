/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'emerald': '#4EA77D',
        'on-emerald': '#18221D',
        'badge-bg': '#E6F4ED',
        'on-badge-bg': '#18221D',
        'success': '#4EA77D',
        'warning': '#D97706',
        'error': '#DC2626',
        'light-primary': '#2F7A57',
        'light-on-primary': '#FFFFFF',
        'light-secondary': '#4B6356',
        'light-on-secondary': '#FFFFFF',
        'light-surface': '#F9FBF9',
        'light-surface-container': '#FFFFFF',
        'light-surface-container-low': '#E6F4ED',
        'light-on-surface': '#18221D',
        'light-on-surface-variant': '#4B6356',
        'light-outline': '#D8E8DF',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '48px',
        'page-margin': '24px',
      },
      fontFamily: {
        'display': ['"Montserrat"', 'sans-serif'],
        'headline': ['"Montserrat"', 'sans-serif'],
        'title': ['"Montserrat"', 'sans-serif'],
        'body': ['"Inter"', 'sans-serif'],
        'label': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['52px', { lineHeight: '58px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '40px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-md': ['22px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['18px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '21px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '250ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
};

if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;

// Lógica del carrito de compras
const prices = [160000, 70000];
const qtys = [1, 1];

function formatCOP(n) {
  return '$' + n.toLocaleString('es-CO');
}

function updateQty(idx, delta) {
  qtys[idx] = Math.max(0, qtys[idx] + delta);
  document.getElementById('qty-' + idx).textContent = String(qtys[idx]);
  
  const sum = qtys[0] * prices[0] + qtys[1] * prices[1];
  document.getElementById('subtotal-val').textContent = formatCOP(sum);
  document.getElementById('total-val').textContent = formatCOP(sum);
  document.querySelector('#cart-count span').textContent = String(qtys[0] + qtys[1]);
}