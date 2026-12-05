import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A project site is served from /<repo>/, not the domain root. The Pages
// workflow derives BASE_PATH from the repository name so a rename cannot
// break asset URLs.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react()],
});
