import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { cwd } from "node:process";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), "");
  const apiUrl = (env.VITE_API_URL || "http://localhost:5000")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": apiUrl,
      },
    },
  };
});
