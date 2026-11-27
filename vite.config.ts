import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'CV_')
  return {
    plugins: [vue()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    define: {
      // Base64 so the address isn't a plain string in the bundle; decoded in the browser.
      __CONTACT_EMAIL_B64__: JSON.stringify(Buffer.from(env.CV_EMAIL ?? '').toString('base64')),
      // CV_WHATSAPP is intentionally NOT defined here: it only goes into the PDFs (Phase 4).
    },
  }
})
