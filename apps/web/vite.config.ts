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
      // (optional) you can also map directly to the core src folder:
      // '@algoviz/core': resolve(__dirname, '../../packages/core/src')
    },
  },
});
