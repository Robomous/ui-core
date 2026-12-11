// @vitest-environment node
/**
 * The URL helpers are pure: they run here with no `window` at all, which is
 * how a router's loader or a server sees them.
 */
import { describe, expect, it } from "vitest";

import {
  filterValueList,
  readFilterParams,
  writeFilterParams,
} from "../../src/lib/filter-params-url";

const IDS = ["site", "status"];

describe("readFilterParams", () => {
  it("reads each named id, and nothing else", () => {
    const values = readFilterParams(new URLSearchParams("page=2&site=mty&status=error"), IDS);
    expect(values).toEqual({ site: "mty", status: "error" });
    expect(values).not.toHaveProperty("page");
  });

  it("gives every id a key, undefined when it is absent", () => {
    const values = readFilterParams(new URLSearchParams("page=2"), IDS);
    expect(Object.keys(values)).toEqual(IDS);
    expect(values).toEqual({ site: undefined, status: undefined });
  });

  it("reads an empty value as no constraint", () => {
    expect(readFilterParams(new URLSearchParams("site=&status=error"), IDS)).toEqual({
      site: undefined,
      status: "error",
    });
  });

  it("reads a repeated parameter as its first value", () => {
    expect(readFilterParams(new URLSearchParams("site=mty&site=gdl"), ["site"])).toEqual({
      site: "mty",
    });
  });

  it("decodes values", () => {
    expect(readFilterParams(new URLSearchParams("site=Monterrey%20DC-2%2F1"), ["site"])).toEqual({
      site: "Monterrey DC-2/1",
    });
  });

  it("takes anything with a get method, such as a router's read-only params", () => {
    const readonlyParams = { get: (name: string) => (name === "site" ? "gdl" : null) };
    expect(readFilterParams(readonlyParams, IDS)).toEqual({ site: "gdl", status: undefined });
  });

  it("is the empty object for no ids", () => {
    expect(readFilterParams(new URLSearchParams("site=mty"), [])).toEqual({});
  });
});

describe("writeFilterParams", () => {
  it("sets the named ids and keeps every unrelated parameter", () => {
    const next = writeFilterParams(new URLSearchParams("page=2&sort=name"), { site: "mty" }, IDS);
    expect(next.toString()).toBe("page=2&sort=name&site=mty");
  });

  it("keeps unrelated parameters when a filter is removed", () => {
    const next = writeFilterParams(
      new URLSearchParams("page=2&site=mty&sort=name"),
      { site: undefined },
      IDS,
    );
    expect(next.toString()).toBe("page=2&sort=name");
  });

  it("deletes an id whose value is missing or empty", () => {
    const next = writeFilterParams(
      new URLSearchParams("site=mty&status=error&page=2"),
      { site: "", status: undefined },
      IDS,
    );
    expect(next.toString()).toBe("page=2");
  });

  it("deletes an id that has no entry in values at all", () => {
    expect(writeFilterParams(new URLSearchParams("site=mty"), {}, IDS).toString()).toBe("");
  });

  it("leaves a parameter outside ids alone even when values names it", () => {
    const next = writeFilterParams(new URLSearchParams("page=2"), { page: "9", site: "mty" }, IDS);
    expect(next.toString()).toBe("page=2&site=mty");
  });

  it("keeps an existing id where it was, and appends new ones in ids order", () => {
    const start = new URLSearchParams("status=error&page=2&site=gdl&sort=name");
    const next = writeFilterParams(start, { site: "mty", status: "done" }, IDS);
    expect(next.toString()).toBe("status=done&page=2&site=mty&sort=name");
    const fresh = writeFilterParams(new URLSearchParams("page=2"), { status: "a", site: "b" }, IDS);
    expect(fresh.toString()).toBe("page=2&site=b&status=a");
  });

  it("returns the same query for the same input, however it is built up", () => {
    const once = writeFilterParams(new URLSearchParams("page=2"), { site: "mty" }, IDS);
    const twice = writeFilterParams(once, { site: "mty" }, IDS);
    expect(twice.toString()).toBe(once.toString());
  });

  it("collapses a repeated id to one value", () => {
    const next = writeFilterParams(new URLSearchParams("site=mty&site=gdl"), { site: "qro" }, IDS);
    expect(next.getAll("site")).toEqual(["qro"]);
  });

  it("does not change the params it was given", () => {
    const start = new URLSearchParams("site=mty&page=2");
    writeFilterParams(start, { site: undefined, status: "error" }, IDS);
    expect(start.toString()).toBe("site=mty&page=2");
  });

  it("encodes values that need it, and reads them back", () => {
    const next = writeFilterParams(new URLSearchParams(), { site: "Monterrey DC-2&1" }, IDS);
    expect(next.toString()).toBe("site=Monterrey+DC-2%261");
    expect(readFilterParams(next, IDS).site).toBe("Monterrey DC-2&1");
  });

  it("accepts a query string, with or without the question mark", () => {
    expect(writeFilterParams("?page=2", { site: "mty" }, IDS).toString()).toBe("page=2&site=mty");
    expect(writeFilterParams("page=2", { site: "mty" }, IDS).toString()).toBe("page=2&site=mty");
  });

  it("round-trips with readFilterParams", () => {
    const values = { site: "mty", status: undefined };
    const written = writeFilterParams(new URLSearchParams("page=2"), values, IDS);
    expect(readFilterParams(written, IDS)).toEqual(values);
  });

  it("works for a router: the function form of setSearchParams", () => {
    // `setSearchParams((prev) => writeFilterParams(prev, next, IDS), { replace: true })`
    const prev = new URLSearchParams("tab=runs&site=gdl");
    const update = (current: URLSearchParams) =>
      writeFilterParams(current, { site: undefined, status: "error" }, IDS);
    expect(update(prev).toString()).toBe("tab=runs&status=error");
  });
});

describe("a filter that holds several values", () => {
  const multiple = ["status"];

  it("reads a multiple id as the list of its comma-separated values", () => {
    const params = new URLSearchParams("status=running,paused&site=a,b");
    expect(readFilterParams(params, IDS, { multiple })).toEqual({
      site: "a,b",
      status: ["running", "paused"],
    });
  });

  it("reads one value of a multiple id as a list of one, and an empty one as no constraint", () => {
    expect(readFilterParams(new URLSearchParams("status=running"), IDS, { multiple })).toEqual({
      site: undefined,
      status: ["running"],
    });
    expect(readFilterParams(new URLSearchParams("status=,"), IDS, { multiple }).status).toBe(
      undefined,
    );
  });

  it("reads an encoded comma as a separator too", () => {
    const params = new URLSearchParams("status=running%2Cpaused");
    expect(readFilterParams(params, IDS, { multiple }).status).toEqual(["running", "paused"]);
  });

  it("writes a list comma-separated in one parameter, and an empty list as nothing", () => {
    const written = writeFilterParams("page=2", { status: ["running", "paused"] }, IDS);
    expect(written.getAll("status")).toEqual(["running,paused"]);
    expect(writeFilterParams(written, { status: [] }, IDS).toString()).toBe("page=2");
  });

  it("round-trips a list with readFilterParams", () => {
    const values = { site: "mty", status: ["running", "paused"] };
    const written = writeFilterParams(new URLSearchParams(), values, IDS);
    expect(readFilterParams(written, IDS, { multiple })).toEqual(values);
  });
});

describe("filterValueList", () => {
  it("gives any value as a list", () => {
    expect(filterValueList(undefined)).toEqual([]);
    expect(filterValueList("")).toEqual([]);
    expect(filterValueList("running")).toEqual(["running"]);
    expect(filterValueList(["running", "", "paused"])).toEqual(["running", "paused"]);
  });
});
