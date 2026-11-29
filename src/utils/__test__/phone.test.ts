import { describe, expect, it } from "vitest";
import { normalizePhone } from "../helper";

describe("normalizePhone", () => {
  it("keeps the canonical dashed format the app already sends", () => {
    expect(normalizePhone("+977-9812345678")).toBe("+977-9812345678");
  });

  it("collapses the undashed variant onto the canonical form", () => {
    expect(normalizePhone("+9779812345678")).toBe("+977-9812345678");
  });

  it("adds the country code separator when missing", () => {
    expect(normalizePhone("9779812345678")).toBe("+977-9812345678");
    expect(normalizePhone("+977 981 234 5678")).toBe("+977-9812345678");
    expect(normalizePhone("+977-981 234-5678")).toBe("+977-9812345678");
  });

  it("trims surrounding whitespace", () => {
    expect(normalizePhone("  +977-9812345678  ")).toBe("+977-9812345678");
  });

  it("splits non-nepalese country codes the same way", () => {
    expect(normalizePhone("+1-4155550123")).toBe("+1-4155550123");
    expect(normalizePhone("+14155550123")).toBe("+1-4155550123");
  });

  it("leaves short numbers untouched apart from cleanup", () => {
    expect(normalizePhone("9812345678")).toBe("+9812345678");
  });

  it("returns null for empty or digitless input", () => {
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone("   ")).toBeNull();
    expect(normalizePhone("+")).toBeNull();
    expect(normalizePhone(null)).toBeNull();
    expect(normalizePhone(undefined)).toBeNull();
  });

  it("is idempotent, so normalizing twice is the same as once", () => {
    const once = normalizePhone("+9779812345678");
    expect(normalizePhone(once)).toBe(once);
  });

  it("produces the same result for every spelling of one number", () => {
    const forms = [
      "+977-9812345678",
      "+9779812345678",
      "977-9812345678",
      "9779812345678",
      "+977 981 234 5678",
    ];
    const normalized = forms.map(normalizePhone);
    expect(new Set(normalized).size).toBe(1);
  });

  it("keeps different numbers distinct", () => {
    expect(normalizePhone("+977-9812345678")).not.toBe(
      normalizePhone("+977-9812345679"),
    );
  });
});
