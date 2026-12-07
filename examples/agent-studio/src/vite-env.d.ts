/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_STUDIO_STATIC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
