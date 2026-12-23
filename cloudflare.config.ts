import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "bella-baje",
    compatibilityDate: "2026-12-22",
    observability: { enabled: true, traces: { enabled: true } },
  },
});
