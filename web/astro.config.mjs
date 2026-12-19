import { defineConfig } from "astro/config";

// Every world is a deterministic, local JSON artifact. No server or API key.
export default defineConfig({ output: "static" });
