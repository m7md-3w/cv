/// <reference types="vite/client" />
declare const __CONTACT_EMAIL_B64__: string
declare const __CONTACT_WHATSAPP_B64__: string

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

interface ImportMetaEnv {
  /** Public URL of the homelab's public.json (served through the tunnel). Optional. */
  readonly VITE_HOMELAB_URL?: string
}
