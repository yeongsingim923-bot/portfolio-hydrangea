import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // 상대 경로로 빌드: 어느 폴더에 올려도 동작
  plugins: [react()],
})
