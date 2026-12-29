import { createHash } from "node:crypto";

import { expect, test } from "vitest";

import { EXTENSION_ID } from "@/config/extension";

import { manifest } from "./manifest";

test("the site sends tax files to this extension", () => {
  // Chrome's rule: the start of the hash of the key, its hexadecimal digits written from a to p
  const hash = createHash("sha256").update(Buffer.from(manifest.key, "base64")).digest("hex");
  const id = [...hash.slice(0, 32)].map((digit) => "abcdefghijklmnop"[parseInt(digit, 16)]);
  expect(id.join("")).toBe(EXTENSION_ID);
});
