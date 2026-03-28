import { describe, expect, it } from "vitest";
import { formatQuery } from "../../lib/formatter";

describe("formatQuery", () => {
  it("formats a valid query", () => {
    const result = formatQuery("{users{id name}}");
    expect(result).toContain("users");
    expect(result).toContain("\n");
  });

  it("returns original on invalid query", () => {
    const invalid = "not valid {{{";
    expect(formatQuery(invalid)).toBe(invalid);
  });

  it("handles empty string", () => {
    expect(formatQuery("")).toBe("");
  });
});
