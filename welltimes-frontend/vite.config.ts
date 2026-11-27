import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // Yeh line lazmi honi chahiye

export default defineConfig({
  plugins: [
    react(), 
    tailwindcss() // Yeh plugin yahan hona chahiye
  ],
})