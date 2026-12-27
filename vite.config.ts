import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  base: "/DorefiQuiz/",

  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "prompt",

      includeAssets: [
        "favicon.svg",
        "favicon.png",
      ],

      manifest: {
        name: "DorefiQuiz",
        short_name: "DorefiQuiz",
        description: "Una forma divertida de aprender juntos",

        start_url: "/DorefiQuiz/",
        scope: "/DorefiQuiz/",

        display: "standalone",

        background_color: "#1b0f4a",
        theme_color: "#6d28d9",

        icons: [
          {
            src: "/DorefiQuiz/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/DorefiQuiz/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});