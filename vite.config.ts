import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },
    },
    server: {
        port: 5173,
        strictPort: true,
        // Bind on 0.0.0.0 so a phone running `npx cap run android` with
        // `server.url` pointed here can reach the dev server over the LAN.
        host: true,
    },
});
