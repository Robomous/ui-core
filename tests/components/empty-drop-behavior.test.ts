/**
 * The pieces of `src/behaviors/empty-drop.ts` that decide something on their own (#247): which
 * files `accept` takes, which key runs which action, and when a drag counts as over its target.
 */
import { describe, expect, it, vi } from "vitest";

import { acceptsFile, createDragTracker, shortcutFor } from "../../src/behaviors/empty-drop";

const key = (key: string, more: Partial<KeyboardEvent> = {}) => ({
  key,
  target: document.body as EventTarget | null,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  repeat: false,
  defaultPrevented: false,
  ...more,
});

describe("acceptsFile", () => {
  it("reads accept as <input accept> does", () => {
    const yaml = { name: "Line-South.YML", type: "" };
    expect(acceptsFile(yaml, ".yaml, .yml")).toBe(true);
    expect(acceptsFile({ name: "notes.txt", type: "text/plain" }, ".yaml,.yml")).toBe(false);
    expect(acceptsFile({ name: "a.png", type: "image/png" }, "image/*")).toBe(true);
    expect(acceptsFile({ name: "a.png", type: "image/png" }, "text/plain")).toBe(false);
    expect(acceptsFile({ name: "a.txt", type: "text/plain" }, "text/plain")).toBe(true);
  });

  it("takes every file when accept is empty", () => {
    expect(acceptsFile({ name: "anything", type: "" }, undefined)).toBe(true);
    expect(acceptsFile({ name: "anything", type: "" }, " , ")).toBe(true);
  });
});

describe("shortcutFor", () => {
  const create = vi.fn();
  const undo = vi.fn();
  const map = { n: create, Backspace: undo };

  it("finds a letter in either case, and a named key exactly", () => {
    expect(shortcutFor(key("N"), map)).toBe(create);
    expect(shortcutFor(key("n"), map)).toBe(create);
    expect(shortcutFor(key("Backspace"), map)).toBe(undo);
    expect(shortcutFor(key("backspace"), map)).toBeUndefined();
    expect(shortcutFor(key("x"), map)).toBeUndefined();
  });

  it("leaves a key with a modifier, a repeat or a handled key alone", () => {
    expect(shortcutFor(key("n", { metaKey: true }), map)).toBeUndefined();
    expect(shortcutFor(key("n", { ctrlKey: true }), map)).toBeUndefined();
    expect(shortcutFor(key("n", { altKey: true }), map)).toBeUndefined();
    expect(shortcutFor(key("n", { repeat: true }), map)).toBeUndefined();
    expect(shortcutFor(key("n", { defaultPrevented: true }), map)).toBeUndefined();
  });

  it("leaves a key typed into a field alone, but not one pressed on a button or a box", () => {
    const input = document.createElement("input");
    const textarea = document.createElement("textarea");
    const checkbox = Object.assign(document.createElement("input"), { type: "checkbox" });
    const button = document.createElement("button");
    expect(shortcutFor(key("n", { target: input }), map)).toBeUndefined();
    expect(shortcutFor(key("Backspace", { target: textarea }), map)).toBeUndefined();
    expect(shortcutFor(key("n", { target: checkbox }), map)).toBe(create);
    expect(shortcutFor(key("n", { target: button }), map)).toBe(create);
  });
});

describe("createDragTracker", () => {
  it("stays over while the drag crosses the target's children", () => {
    const onChange = vi.fn();
    const tracker = createDragTracker(onChange);
    const target = document.createElement("div");
    const child = document.createElement("span");
    tracker.enter(target);
    // Entering a child comes before leaving the node it left.
    tracker.enter(child);
    tracker.leave(target);
    expect(onChange.mock.calls).toEqual([[true]]);
    tracker.leave(child);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it("resets after a drop", () => {
    const onChange = vi.fn();
    const tracker = createDragTracker(onChange);
    tracker.enter(document.body);
    tracker.reset();
    tracker.reset();
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });
});
