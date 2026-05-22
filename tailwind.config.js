import preset from '../shared/tailwind-preset.cjs';
import tailwindAnimate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [preset],
  plugins: [tailwindAnimate],
  content: ['./index.html', './src/**/*.{js,jsx}', '../shared/**/*.{js,jsx}'],
};
