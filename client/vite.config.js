import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react() , tailwindcss],

  // The proxy forwards /api calls to Express, so you won't need CORS tricks in the browser:
  
  server : {
    proxy : {'/api' : 'http://localhost:4000'},
  },
})
