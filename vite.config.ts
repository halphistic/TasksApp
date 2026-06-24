import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/TasksApp/",
  plugins: [react()],
  server: {
    host: true,
  },
  build: {
    outDir: "dist",
  },
});
