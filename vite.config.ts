import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { mockApi } from "./mockApi";

export default defineConfig({
  plugins: [react(), mockApi()],
  test: { environment: "jsdom" },
});
