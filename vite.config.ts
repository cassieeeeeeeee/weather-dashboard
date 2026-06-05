import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Recharts 3 depends on react-redux / @reduxjs/toolkit. Force a single React
  // instance so Vite's dependency pre-bundling can't introduce a second copy in
  // dev — a second copy surfaces as "Invalid hook call".
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
