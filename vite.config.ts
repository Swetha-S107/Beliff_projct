import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react()
    ],
    server: {
      host: true, // Exposes the server to the network
    },
    define: {
      // Prevents crash if API_KEY is missing by defaulting to empty string
      'process.env.API_KEY': JSON.stringify(env.API_KEY || '')
    }
  }
})