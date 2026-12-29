import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig, type Plugin, runnerImport } from "vite";

import type * as Manifest from "./manifest";

const pathTo = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The manifest, and the images shared with the site. */
const staticFiles: Plugin = {
  name: "extension-static-files",
  async generateBundle() {
    // Loaded by Vite, which knows the "@/" paths; an import at the top of this file does not
    const { module } = await runnerImport<typeof Manifest>(pathTo("./manifest.ts"), {
      configFile: false,
      resolve: { tsconfigPaths: true },
    });
    const files = {
      "manifest.json": JSON.stringify(module.manifest, null, 2),
      "icon-48.png": readFileSync(pathTo("./icon-48.png")),
      "icon-128.png": readFileSync(pathTo("./icon-128.png")),
      "wordmark.svg": readFileSync(pathTo("../public/wordmark.svg")),
    };
    for (const [fileName, source] of Object.entries(files))
      this.emitFile({ type: "asset", fileName, source });
  },
};

// Two builds: Chrome loads a content script as one plain file, which cannot share modules with the rest
export default defineConfig(({ mode }) => {
  const isContentScript = mode === "content-script";
  return {
    root: pathTo("."),
    publicDir: false,
    css: { postcss: pathTo("..") },
    resolve: { tsconfigPaths: true, alias: { "next/link": pathTo("./next-link.tsx") } },
    plugins: isContentScript ? [] : [staticFiles],
    build: isContentScript
      ? {
          emptyOutDir: false,
          lib: {
            entry: pathTo("./content-script.ts"),
            name: "limpidia",
            formats: ["iife"],
            fileName: () => "content-script.js",
          },
        }
      : {
          rolldownOptions: {
            input: {
              card: pathTo("./card.html"),
              mascot: pathTo("./mascot.html"),
              "hidden-page": pathTo("./hidden-page.html"),
              background: pathTo("./background.ts"),
            },
            output: { entryFileNames: "[name].js" },
          },
        },
  };
});
