import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  resolve: {
    alias: {
      // Allows imports such as "@algoviz/core/…"
      //'@algoviz': resolve(__dirname, '../../packages'),
    },
  },
  server: {
    watch: {
      // Ensure Vite watches workspace package sources for HMR
      ignored: ['!**/packages/**'],
    },
    port: 5174, strictPort: true 
  },
});
