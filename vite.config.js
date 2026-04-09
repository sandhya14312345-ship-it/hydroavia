// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     port: 3102,
//     proxy: {

//       "/v1/webapi": {
//         target: "http://localhost:3000",
//         changeOrigin: true,
//         secure: false,
//         ws: true,
//       },
//        "/images/*": {
//         target: "http://localhost:3000",
//         changeOrigin: true,
//         secure: false,
//           rewrite: (p) => p.replace("/images", "")
//       },
//       "/api/splats": {
//         target: "https://remote-server.com",
//         changeOrigin: true,
//       },
//       "/flags": {
//         target: "https://purecatamphetamine.github.io",
//         changeOrigin: true,
//         rewrite: (p) =>
//           p.replace("/flags", "/country-flag-icons/3x2"),
//       }
//     },
//     headers: {
//       // "Cross-Origin-Opener-Policy": "same-origin",
//       // "Cross-Origin-Embedder-Policy": "require-corp",
//     },
//   },
// });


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
        target: "http://localhost:3103",
        changeOrigin: true,
        ws: true,
      },

      "/images": {
        target: "http://localhost:3103",
        changeOrigin: true,
        rewrite: (p) => {
          return p.replace("/images", "");
        },
      },

      "/api/splats": {
        target: "https://remote-server.com",
        changeOrigin: true,
      },

      "/flags": {
        target: "https://purecatamphetamine.github.io",
        changeOrigin: true,
        rewrite: (p) =>
          p.replace("/flags", "/country-flag-icons/3x2"),
      },
    },
    headers: {},
  },
});
