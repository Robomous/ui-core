// @vitest-environment node
/**
 * FilterBar's URL format, as pure functions: what a router's loader reads and what its navigation
 * writes. Held here without a DOM because a server module imports them.
 */
import { describe, expect, it } from "vitest";

import {
  readFilterBarParams,
  resolveFilterBarDateRange,
  writeFilterBarParams,
  type FilterBarParam,
} from "../../src/lib/filter-bar-url";

const PARAMS: FilterBarParam[] = [
  { id: "status", type: "options" },
  { id: "date", type: "date-range" },
  { id: "amount", type: "number-range" },
];

describe("readFilterBarParams", () => {
  it("reads repeated options, a preset, a custom range and a number range", () => {
    const search = new URLSearchParams(
      "status=paid&status=overdue&status=paid&date=2026-12-01..2026-12-11&amount=5000..",
    );
    expect(readFilterBarParams(search, PARAMS)).toEqual({
      status: ["paid", "overdue"],
      date: { from: "2026-12-01", to: "2026-12-11" },
      amount: { min: 5000 },
    });
    expect(readFilterBarParams(new URLSearchParams("date=7d"), PARAMS)).toEqual({
      date: { preset: "7d" },
    });
  });

  it("leaves out what is empty or does not parse, and parameters no filter owns", () => {
    const search = new URLSearchParams("status=&date=2026-02-30..&amount=abc..&page=2&amount=1..2");
    expect(readFilterBarParams(search, PARAMS)).toEqual({});
    expect(readFilterBarParams(new URLSearchParams("amount=1..2..3"), PARAMS)).toEqual({});
  });

  it("takes anything with getAll, such as a router's read-only params", () => {
    const readOnly = { getAll: (key: string) => (key === "status" ? ["paid"] : []) };
    expect(readFilterBarParams(readOnly, PARAMS)).toEqual({ status: ["paid"] });
  });
});

describe("writeFilterBarParams", () => {
  it("writes each kind, keeps a parameter's place and leaves the others alone", () => {
    const next = writeFilterBarParams(
      "page=2&status=draft&sort=name",
      { status: ["paid", "overdue"], date: { to: "2026-12-11" }, amount: { min: 0, max: 50 } },
      PARAMS,
    );
    expect(next.toString()).toBe(
      "page=2&status=paid&status=overdue&sort=name&date=..2026-12-11&amount=0..50",
    );
  });

  it("removes a filter with no value, and does not change its input", () => {
    const input = new URLSearchParams("status=paid&date=7d&q=x");
    const next = writeFilterBarParams(input, { date: {} }, PARAMS);
    expect(next.toString()).toBe("q=x");
    expect(input.toString()).toBe("status=paid&date=7d&q=x");
  });

  it("round-trips through readFilterBarParams", () => {
    const values = {
      status: ["a b", "c,d"],
      date: { preset: "month" },
      amount: { min: -5.5, max: 1e6 },
    };
    expect(readFilterBarParams(writeFilterBarParams("", values, PARAMS), PARAMS)).toEqual(values);
  });
});

describe("resolveFilterBarDateRange", () => {
  const filter = {
    presets: [{ value: "7d", range: () => ({ from: "2026-12-05", to: "2026-12-11" }) }],
  };

  it("resolves a preset through its range, and passes a custom range through", () => {
    expect(resolveFilterBarDateRange(filter, { preset: "7d" })).toEqual({
      from: "2026-12-05",
      to: "2026-12-11",
    });
    expect(resolveFilterBarDateRange(filter, { from: "2026-01-01" })).toEqual({
      from: "2026-01-01",
      to: undefined,
    });
    expect(resolveFilterBarDateRange(filter, { preset: "unknown" })).toEqual({});
    expect(resolveFilterBarDateRange(filter, undefined)).toEqual({});
  });
});
