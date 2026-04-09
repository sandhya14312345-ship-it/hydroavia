import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    host: "0.0.0.0",   // 🔴 REQUIRED for LAN
    port: 3102,
    strictPort: true,
    proxy: {
      "/v1/webapi": {
        target: //"http://192.168.1.179:3103",
        "http://localhost:3103",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
      "/images": {
        target: //"http://192.168.1.179:3103/",
         "http://localhost:3103",
        changeOrigin: true,
        rewrite: (p) => {
          console.log("PROXY HIT:", p);
          return p.replace("/images", "");
        },
      },
      "/api/splats": {
        target: "https://remote-server.com",
        changeOrigin: true,
      },
    },
    headers: {
      // "Cross-Origin-Opener-Policy": "same-origin",
      // "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
});
