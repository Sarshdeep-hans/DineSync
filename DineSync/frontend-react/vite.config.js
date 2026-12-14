import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite config: React plugin for JSX, Tailwind plugin for CSS classes
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173
  }
});
