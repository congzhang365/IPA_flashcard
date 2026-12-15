/// <reference types="vite/client" />

declare const __APP_VERSION__: string;
declare const __BUNDLED_AUDIO_FILES__: string[];
declare const __BUNDLED_WORD_FILES__: string[];

interface ImportMetaEnv {
  readonly VITE_LIKES_API_URL?: string;
}
