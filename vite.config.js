/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Em desenvolvimento, as chamadas para /api são repassadas ao back-end Spring Boot
// (IntelliJ, porta 8080). Assim o navegador só fala com o Vite e não há problema de CORS.
// Para apontar para outro servidor, defina VITE_PROXY_TARGET (ex.: no arquivo .env).
export default defineConfig(({ mode }) => {
  const alvo = process.env.VITE_PROXY_TARGET || 'http://localhost:8080'
  void mode
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: alvo, changeOrigin: true },
      },
    },
  }
})
