import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // ADD THIS LINE BELOW (Make sure the name matches your repo exactly)
  base: '/Task_Board_Assessment/',
  plugins: [react()],
})