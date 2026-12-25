import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';
export default defineConfig({ plugins: [vue()], esbuild: { jsx: 'automatic' }, test: { environment: 'happy-dom', include: ['test/**/*.test.{ts,tsx}'] } });
