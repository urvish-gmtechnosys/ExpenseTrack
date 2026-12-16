import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})



/*
npm install react-router-dom axios
npm install react-hook-form zod @hookform/resolvers
npm install recharts lucide-react react-hot-toast


*/