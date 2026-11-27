import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cvVersion, pdfFileName } from './scripts/version.mjs'

/**
 * Two builds from one source:
 *   vite build                 → dist/        the website (deployed)
 *   vite build --mode print    → dist-print/  the PDF page (rendered to PDF by scripts/pdf.mjs, never deployed)
 * Only the print build gets the WhatsApp number.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'CV_')
  const print = mode === 'print'
  const b64 = (s = '') => JSON.stringify(Buffer.from(s).toString('base64'))
  const v = cvVersion()
  return {
    plugins: [vue()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    define: {
      // Base64 so the address isn't a plain string in the bundle; decoded in the browser.
      __CONTACT_EMAIL_B64__: b64(env.CV_EMAIL),
      __CONTACT_WHATSAPP_B64__: b64(print ? env.CV_WHATSAPP : ''),
      __CV_UPDATED__: JSON.stringify(v.updated),
      __CV_VERSION__: JSON.stringify(v.id),
      __CV_PDF_EN__: JSON.stringify(pdfFileName('en', v.updated)),
      __CV_PDF_AR__: JSON.stringify(pdfFileName('ar', v.updated)),
    },
    build: {
      outDir: print ? 'dist-print' : 'dist',
      rollupOptions: { input: print ? 'print.html' : 'index.html' },
    },
  }
})
