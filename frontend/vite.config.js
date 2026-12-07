import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const baseHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
};

const csp = (scriptSrc) =>
  `default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self' ws://localhost:5173`;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:3000", changeOrigin: true },
    },
    headers: {
      ...baseHeaders,
      // dev: o Fast Refresh precisa de script inline
      "Content-Security-Policy": csp("'self' 'unsafe-inline'"),
    },
  },
  preview: {
    headers: {
      ...baseHeaders,
      // build final não tem inline, então fica rígido
      "Content-Security-Policy": csp("'self'"),
    },
  },
});