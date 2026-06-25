/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the external edge-api backend (used by the real API client). */
  readonly VITE_EDGE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
