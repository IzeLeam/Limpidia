import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig, type Plugin } from "vite";

import { manifest } from "./manifest";

const pathTo = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The manifest, and the images shared with the site. */
const staticFiles: Plugin = {
  name: "extension-static-files",
  generateBundle() {
    const files = {
      "manifest.json": JSON.stringify(manifest, null, 2),
      "icon.png": readFileSync(pathTo("../src/app/apple-icon.png")),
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
            input: { card: pathTo("./card.html"), background: pathTo("./background.ts") },
            output: { entryFileNames: "[name].js" },
          },
        },
  };
});
