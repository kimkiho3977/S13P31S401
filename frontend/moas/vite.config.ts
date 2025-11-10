// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'
// import path from 'path'

// export default defineConfig({
//   plugins: [react(), tailwindcss()],
//   define: {
//     'process.env': {},
//     global: 'globalThis',
//   },
//   resolve: {
//     alias: {
//       '@': path.resolve(__dirname, './src'),
//       buffer: 'buffer',
//       process: 'process',
//     },
//   },
//   optimizeDeps: {
//     esbuildOptions: {
//       define: {
//         global: 'globalThis',
//       },
//     },
//   },
//   server: {
//     proxy: {
//       '/api': {
//         target: 'https://k13s401.p.ssafy.io',
//         changeOrigin: true,
//         secure: false,
//       },
//     },
//   },
// })

// frontend/moas/vite.config.ts

import { defineConfig, loadEnv } from 'vite' // 1. loadEnv만 import에 추가
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// 2. defineConfig를 함수로 감싸고, mode를 인자로 받도록 수정
export default defineConfig(({ mode }) => {
  // 3. loadEnv를 호출하여 환경 변수를 가져오는 코드 한 줄 추가
  const env = loadEnv(mode, process.cwd(), '');

  // 기존에 있던 설정 객체를 return 문 안에 그대로 넣습니다.
  return {
    // ★★★ 여기에 base 옵션만 추가하면 됩니다 ★★★
    base: env.VITE_BASE_URL || '/',

    // ===========================================
    // 아래는 원래 있던 코드 그대로입니다.
    // ===========================================
    plugins: [react(), tailwindcss()],
    define: {
      'process.env': {},
      global: 'globalThis',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        buffer: 'buffer',
        process: 'process',
      },
    },
    optimizeDeps: {
      esbuildOptions: {
        define: {
          global: 'globalThis',
        },
      },
    },
    server: {
      proxy: {
        '/api': {
          target: 'https://k13s401.p.ssafy.io',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})