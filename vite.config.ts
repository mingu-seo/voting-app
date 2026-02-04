import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // 명시적으로 모든 네트워크 인터페이스에 바인딩
    port: 3000,
    strictPort: true,
    hmr: {
      host: '192.168.219.99', // 외부 접속을 위한 실제 IP 주소
      port: 3000,
    },
    proxy: {
      '/socket.io': {
        target: 'http://localhost:3001',
        ws: true,
        changeOrigin: true
      }
    }
  }
})
