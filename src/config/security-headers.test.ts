import { expect, test } from "vitest";

import { EXTENSION_ID, READING_PAGE } from "./extension";
import { SECURITY_HEADERS } from "./security-headers";

test("one page can be framed, by our extension only", () => {
  const framedBy = SECURITY_HEADERS.map(({ source, headers }) => [
    source,
    headers[0].value.split("frame-ancestors ")[1],
  ]);
  expect(framedBy).toStrictEqual([
    ["/(.*)", "'none'"],
    [READING_PAGE, `chrome-extension://${EXTENSION_ID}`],
  ]);
});
