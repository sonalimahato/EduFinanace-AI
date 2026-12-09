import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const apiRoutes = [
  "/auth",
  "/profiles",
  "/scholarships",
  "/loans",
  "/admin",
  "/recommendations",
  "/applications",
  "/notifications",
  "/chat",
  "/essay/",
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_URL || process.env.VITE_API_URL;

  return {
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      proxy: apiTarget
        ? Object.fromEntries(apiRoutes.map((route) => [route, apiTarget]))
        : {},
    },
  };
});
