import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{ts,tsx}'], theme: { extend: { colors: { nexus: { base: '#08090d', panel: '#12151d', gold: '#f5c542' } }, boxShadow: { neon: '0 0 28px rgba(245,197,66,.18)' } } }, plugins: [] } satisfies Config;
