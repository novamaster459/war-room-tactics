/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vanillajs" />

declare module '*.glsl' {
  const value: string;
  export default value;
}
