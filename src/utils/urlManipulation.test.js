import { describe, expect, it } from "vitest";
import { parseParamValues, serializeParamValues } from "./urlManipulation";

describe("URL filter values", () => {
  it("round-trips city names containing commas", () => {
    const cities = ["Ștefănești, Argeș", "Ștefănești, Botoșani"];
    const serialized = serializeParamValues("orase", cities);

    expect(parseParamValues("orase", serialized)).toEqual(cities);
  });

  it("parses existing comma-separated city URLs without splitting city names", () => {
    expect(
      parseParamValues(
        "orase",
        "Ștefănești, Argeș,Ștefănești, Botoșani"
      )
    ).toEqual(["Ștefănești, Argeș", "Ștefănești, Botoșani"]);
  });

  it("keeps comma-separated non-city values unchanged", () => {
    expect(parseParamValues("remote", "on-site,hybrid")).toEqual([
      "on-site",
      "hybrid"
    ]);
  });
});
