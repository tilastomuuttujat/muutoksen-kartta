import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error JavaScript-moduuli ilman tyyppejä
import { buildData } from "../../scripts/maasto-v20/build-data.mjs";
describe("Tilastomaasto v1.1–v2.0", () => {
  it("lähdeaineiston tiivistelmä ei muuta tuloksia", () => {
    expect(JSON.parse(readFileSync("public/maasto-v20/data.json", "utf8"))).toEqual(JSON.parse(JSON.stringify(buildData())));
  });
  it("puhdas laskenta ja lähdeaineistotestit", () => {
    expect(() => execFileSync(process.execPath, ["public/maasto-v20/test.mjs"])).not.toThrow();
  });
});
