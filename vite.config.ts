import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command, isSsrBuild }) => {
  return {
    plugins: [react()],
    base: command === 'serve' ? '/' : '/EducaGameEvolui/',
    // O servidor (vite build --ssr server/index.ts) não leva as imagens do app junto
    publicDir: isSsrBuild ? false : 'public',
  }
})
