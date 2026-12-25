import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
    appId: "com.guiddini.app",
    appName: "Guiddini",
    webDir: "dist",
    plugins: {
        // The app draws its own safe-area padding (see `pt-safe` / `pb-safe`
        // in globals.css), so the native layer must hand us the full screen
        // instead of insetting the WebView itself.
        SystemBars: {
            insetsHandling: "disable",
        },
        StatusBar: {
            style: "LIGHT",
            backgroundColor: "#ffffff",
        },
        Keyboard: {
            // The viewport meta carries `interactive-widget=resizes-content`,
            // so the layout viewport shrinks and anything pinned with
            // `fixed bottom-0` rides above the keyboard without JS offsets.
            resize: "native",
        },
    },
};

export default config;
