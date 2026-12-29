import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "e387c758a603f36dc10e3b27cf314a4b",
  worker: defineWorker({
    name: "tirana-city-church-image-portal",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-29",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      IMAGES_BUCKET: bindings.r2({ name: "tirana-city-church-image-portal" }),
      AUTH_GOOGLE_ID: bindings.secret(),
      AUTH_GOOGLE_SECRET: bindings.secret(),
      AUTH_SECRET: bindings.secret(),
    },
  }),
});
