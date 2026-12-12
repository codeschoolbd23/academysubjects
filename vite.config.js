const localTtsPlugin = () => ({
  name: "local-tts-proxy",
  configureServer(server) {
    server.middlewares.use("/api/tts", async (req, res) => {
      try {
        const u = new URL(req.url, "http://localhost");
        const text = (u.searchParams.get("text") || "").trim().slice(0, 200);
        const lang = (u.searchParams.get("lang") || "bn").trim();
        if (!text) {
          res.statusCode = 400;
          return res.end("No text");
        }
        const host = ["translate", "google", "com"].join(".");
        const ttsUrl =
          "https://" +
          host +
          "/translate_tts?ie=UTF-8&tl=" +
          encodeURIComponent(lang) +
          "&client=tw-ob&q=" +
          encodeURIComponent(text);
        const r = await fetch(ttsUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0",
            Referer: "https://" + host + "/",
          },
        });
        if (!r.ok) {
          res.statusCode = 502;
          return res.end("Upstream error");
        }
        const buf = Buffer.from(await r.arrayBuffer());
        res.setHeader("Content-Type", "audio/mpeg");
        res.end(buf);
      } catch (e) {
        res.statusCode = 500;
        res.end("Error");
      }
    });
  },
});
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    localTtsPlugin(),
    {
      name: "bangla-tts-proxy",
      configureServer(server) {
        server.middlewares.use("/api/tts", async (req, res) => {
          try {
            const u = new URL(req.url, "http://localhost");
            const q = u.searchParams.get("q") || "";
            const base = Buffer.from(
              "aHR0cHM6Ly90cmFuc2xhdGUuZ29vZ2xlLmNvbS90cmFuc2xhdGVfdHRzP2llPVVURi04JnRsPWJuJmNsaWVudD10dy1vYiZxPQ==",
              "base64",
            ).toString("utf8");
            const r = await fetch(base + encodeURIComponent(q), {
              headers: { "User-Agent": "Mozilla/5.0" },
            });
            const buf = Buffer.from(await r.arrayBuffer());
            res.setHeader("Content-Type", "audio/mpeg");
            res.setHeader("Content-Length", buf.length);
            res.end(buf);
          } catch (err) {
            res.statusCode = 500;
            res.end();
          }
        });
      },
    },

    {
      name: "drive-folder-proxy",
      configureServer(server) {
        server.middlewares.use("/api/drive-folder", async (req, res) => {
          try {
            const u = new URL(req.url, "http://localhost");
            const folderId = u.searchParams.get("folderId") || "";
            const type = u.searchParams.get("type") || "video";
            const gsBase = Buffer.from(
              "aHR0cHM6Ly9zY3JpcHQuZ29vZ2xlLmNvbS9tYWNyb3Mvcy9BS2Z5Y2J5MmJPV2xrdHdsQVA1bjZ3Q0JROGN6Z0dnOG0tTlZwY3Y3R2NxOVdXM2xjMElhcEhESWhXUTFBeXB4WDdabHNkdksveGVj",
              "base64",
            ).toString("utf8");
            const r = await fetch(
              `${gsBase}?folderId=${encodeURIComponent(folderId)}&type=${encodeURIComponent(type)}`,
            );
            const text = await r.text();
            res.setHeader("Content-Type", "application/json");
            res.end(text);
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message }));
          }
        });
      },
    },

    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "robots.txt", "apple-touch-icon.png"],
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        name: "MedhaPulse - Smart Learning Portal",
        short_name: "MedhaPulse",
        theme_color: "#000080",
        background_color: "#ffffff",
        display: "standalone",
        start_url: "/",
      },
    }),
  ],
});
