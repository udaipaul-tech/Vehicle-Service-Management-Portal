import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // bind to all addresses (IPv4 & IPv6) so `localhost` resolves correctly
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
  // Expose VITE_API_URL to the browser bundle
  define: {
    __API_URL__: JSON.stringify(process.env.VITE_API_URL || ''),
  },
});
