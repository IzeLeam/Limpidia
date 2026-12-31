import { expect, test } from "vitest";

import { listMissions } from "./missions";

const idsOf = (...args: Parameters<typeof listMissions>) =>
  listMissions(...args).map(({ id }) => id);

test("after the purchase, only what the member has not seen yet", () => {
  expect(idsOf("plus", ["taxFile", "comparison"], true)).toEqual(["extension", "simulator"]);
  expect(idsOf("plus", [], true)).toEqual(["taxFile", "extension", "simulator"]);
});

test("a browser without our extension is offered the boxes to copy", () => {
  expect(idsOf("plus", ["taxFile"], false)).toEqual(["declaration"]);
});
