/// <reference types="vite/client" />
declare const __CONTACT_EMAIL_B64__: string
declare const __CONTACT_WHATSAPP_B64__: string
/** Date of the last content change (YYYY-MM-DD) and the version id "date · commit". */
declare const __CV_UPDATED__: string
declare const __CV_VERSION__: string
/** Download file names, e.g. Mohammed-Omar-CV-EN-2026-11.pdf */
declare const __CV_PDF_EN__: string
declare const __CV_PDF_AR__: string

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

interface ImportMetaEnv {
  /** Public URL of the homelab's public.json (served through the tunnel). Optional. */
  readonly VITE_HOMELAB_URL?: string
}
