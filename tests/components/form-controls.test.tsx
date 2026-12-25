/**
 * Checkbox, Switch and Slider: the three controls whose state is only ever an `aria-*` attribute
 * on an element that is not a native input, so a screen reader loses them silently when that
 * attribute stops moving. Tested by role and value, never by class string.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Checkbox } from "../../src/components/checkbox";
import { Label } from "../../src/components/label";
import { Slider } from "../../src/components/slider";
import { Switch } from "../../src/components/switch";

describe("Checkbox", () => {
  it("toggles from its label and from the keyboard, and says so in aria-checked", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept the terms</Label>
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: "Accept the terms" });
    expect(box.getAttribute("aria-checked")).toBe("false");

    await user.click(screen.getByText("Accept the terms"));
    expect(box.getAttribute("aria-checked")).toBe("true");

    box.focus();
    await user.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("false");
  });

  it("reports the indeterminate state as mixed", () => {
    render(<Checkbox aria-label="Select all" checked="indeterminate" />);
    expect(screen.getByRole("checkbox", { name: "Select all" }).getAttribute("aria-checked")).toBe(
      "mixed",
    );
  });

  it("is a button that never submits its form, and still posts its value", async () => {
    const user = userEvent.setup();
    let submitted: FormData | undefined;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted = new FormData(event.currentTarget);
        }}
      >
        <Checkbox aria-label="Subscribe" name="subscribe" defaultChecked />
        <button type="submit">Save</button>
      </form>,
    );
    const box = screen.getByRole("checkbox", { name: "Subscribe" });
    expect(box.getAttribute("type")).toBe("button");

    await user.click(box);
    await user.click(box);
    expect(submitted).toBeUndefined();

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submitted?.get("subscribe")).toBe("on");
  });

  it("cannot be toggled while disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="Locked" disabled />);
    const box = screen.getByRole("checkbox", { name: "Locked" });
    await user.click(box);
    expect(box.getAttribute("aria-checked")).toBe("false");
  });
});

describe("Switch", () => {
  it("is a switch, not a pressed button, and flips from pointer and Space", async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="Auto-save" />);
    const toggle = screen.getByRole("switch", { name: "Auto-save" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    expect(toggle.hasAttribute("aria-pressed")).toBe(false);
    expect(toggle.getAttribute("type")).toBe("button");

    await user.click(toggle);
    expect(toggle.getAttribute("aria-checked")).toBe("true");

    await user.keyboard(" ");
    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });

  it("reports each change to the caller", async () => {
    const user = userEvent.setup();
    const changes: boolean[] = [];
    render(<Switch aria-label="Notify" onCheckedChange={(checked) => changes.push(checked)} />);
    await user.click(screen.getByRole("switch", { name: "Notify" }));
    await user.click(screen.getByRole("switch", { name: "Notify" }));
    expect(changes).toEqual([true, false]);
  });
});

describe("Slider", () => {
  it("names the thumb, which is the element announced, and moves it from the keyboard", async () => {
    const user = userEvent.setup();
    render(<Slider aria-label="Confidence" defaultValue={[40]} step={5} />);
    const thumb = screen.getByRole("slider", { name: "Confidence" });
    expect(thumb.getAttribute("aria-valuenow")).toBe("40");
    expect(thumb.getAttribute("aria-valuemin")).toBe("0");
    expect(thumb.getAttribute("aria-valuemax")).toBe("100");

    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("45");
    await user.keyboard("{End}");
    expect(thumb.getAttribute("aria-valuenow")).toBe("100");
  });

  it("renders one thumb when given no value, as Radix starts at [min]", () => {
    render(<Slider aria-label="Threshold" />);
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(1);
    expect(thumbs[0]?.getAttribute("aria-valuenow")).toBe("0");
  });

  it("gives each thumb of a range its own name", () => {
    render(<Slider aria-label="Score range" defaultValue={[20, 80]} />);
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual(["20", "80"]);
    expect(thumbs.map((thumb) => thumb.getAttribute("aria-label"))).toEqual([
      "Score range minimum",
      "Score range maximum",
    ]);
    expect(screen.getByRole("slider", { name: "Score range maximum" })).toBe(thumbs[1]);
  });

  it("names the thumbs of a range through aria-labelledby and the thumb's own suffix", () => {
    render(
      <>
        <span id="price-label">Price</span>
        <Slider aria-labelledby="price-label" defaultValue={[20, 80]} />
      </>,
    );
    expect(screen.getByRole("slider", { name: "Price minimum" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Price maximum" })).toBeTruthy();
  });

  it("numbers the thumbs when there are more than two values", () => {
    render(<Slider aria-label="Stops" defaultValue={[10, 50, 90]} />);
    const names = screen.getAllByRole("slider").map((thumb) => thumb.getAttribute("aria-label"));
    expect(names).toEqual(["Stops 1 of 3", "Stops 2 of 3", "Stops 3 of 3"]);
  });

  it("takes a name for each thumb from thumbLabels", () => {
    render(
      <Slider
        aria-label="Price"
        thumbLabels={["Lowest price", "Highest price"]}
        defaultValue={[20, 80]}
      />,
    );
    expect(screen.getByRole("slider", { name: "Lowest price" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Highest price" })).toBeTruthy();
  });

  it("leaves Radix's own names on a range that is given none", () => {
    render(<Slider defaultValue={[20, 80]} />);
    expect(screen.getByRole("slider", { name: "Minimum" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Maximum" })).toBeTruthy();
  });

  /** The slider's inline value: one per slider, written at its end (it was a per-thumb bubble). */
  const valueOf = (thumb: HTMLElement) =>
    thumb
      .closest<HTMLElement>('[data-slot="slider"]')
      ?.querySelector<HTMLElement>('[data-slot="slider-value"]');

  describe("label", () => {
    it("names the thumb from the label written inside it, not twice", () => {
      render(<Slider label="Volume" defaultValue={[60]} />);
      const thumb = screen.getByRole("slider", { name: "Volume" });
      const label = screen.getByText("Volume");
      expect(thumb.getAttribute("aria-labelledby")).toBe(label.id);
      expect(thumb.hasAttribute("aria-label")).toBe(false);
    });

    it("wins over aria-label, and names each thumb of a range with its suffix", () => {
      render(
        <Slider label="Columns" aria-label="Ignored" defaultValue={[4, 9]} min={1} max={12} />,
      );
      expect(screen.getByRole("slider", { name: "Columns minimum" })).toBeTruthy();
      expect(screen.getByRole("slider", { name: "Columns maximum" })).toBeTruthy();
    });

    it("ignores aria-label on a single thumb when label is given", () => {
      render(<Slider label="Volume" aria-label="Ignored" defaultValue={[60]} />);
      const thumb = screen.getByRole("slider", { name: "Volume" });
      expect(thumb.hasAttribute("aria-label")).toBe(false);
    });

    it("reads a passed aria-labelledby after the label, not instead of it", () => {
      render(
        <>
          <span id="width-unit">in pixels</span>
          <Slider label="Width" aria-labelledby="width-unit" defaultValue={[12]} max={40} />
        </>,
      );
      const thumb = screen.getByRole("slider", { name: "Width in pixels" });
      const label = screen.getByText("Width");
      expect(thumb.getAttribute("aria-labelledby")).toBe(`${label.id} width-unit`);
    });

    it("adds a passed aria-labelledby to each thumb of a range, before its suffix", () => {
      render(
        <>
          <span id="price-currency">in euros</span>
          <Slider label="Price" aria-labelledby="price-currency" defaultValue={[20, 80]} />
        </>,
      );
      expect(screen.getByRole("slider", { name: "Price in euros minimum" })).toBeTruthy();
      expect(screen.getByRole("slider", { name: "Price in euros maximum" })).toBeTruthy();
    });

    it("names each id once, the label's first", () => {
      render(
        <>
          <span id="gain-unit">in decibels</span>
          <Slider label="Gain" aria-labelledby=" gain-unit  gain-unit " defaultValue={[3]} />
        </>,
      );
      const thumb = screen.getByRole("slider", { name: "Gain in decibels" });
      const label = screen.getByText("Gain");
      expect(thumb.getAttribute("aria-labelledby")).toBe(`${label.id} gain-unit`);
      // The label's own id, passed back by a caller who read it, is not repeated either.
      const { rerender } = render(<Slider label="Echo" defaultValue={[1]} />);
      const echoLabel = screen.getByText("Echo");
      rerender(<Slider label="Echo" aria-labelledby={echoLabel.id} defaultValue={[1]} />);
      expect(screen.getByRole("slider", { name: "Echo" }).getAttribute("aria-labelledby")).toBe(
        echoLabel.id,
      );
    });
  });

  describe("step labels and value text", () => {
    const SIZES = ["XS", "S", "M", "L", "XL"];

    it("writes the step's name and announces it as aria-valuetext, as the keys move it", async () => {
      const user = userEvent.setup();
      render(<Slider label="Size" defaultValue={[2]} min={0} max={4} stepLabels={SIZES} />);
      const thumb = screen.getByRole("slider", { name: "Size" });
      expect(thumb.getAttribute("aria-valuenow")).toBe("2");
      expect(thumb.getAttribute("aria-valuetext")).toBe("M");
      expect(valueOf(thumb)?.textContent).toBe("M");
      thumb.focus();
      await user.keyboard("{ArrowRight}");
      expect(thumb.getAttribute("aria-valuetext")).toBe("L");
      expect(valueOf(thumb)?.textContent).toBe("L");
    });

    it("names the step from min and step, and wins over format", () => {
      render(
        <Slider
          label="Fill"
          defaultValue={[50]}
          step={25}
          stepLabels={["Empty", "Quarter", "Half", "Three quarters", "Full"]}
          format={{ style: "unit", unit: "percent" }}
          locale="en-US"
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Fill" });
      expect(thumb.getAttribute("aria-valuetext")).toBe("Half");
      expect(valueOf(thumb)?.textContent).toBe("Half");
    });

    it("writes a step with no name as the formatted number", () => {
      render(
        <Slider
          label="Level"
          defaultValue={[3]}
          min={0}
          max={4}
          stepLabels={["Off", "Low"]}
          format={{ style: "unit", unit: "percent" }}
          locale="en-US"
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Level" });
      expect(thumb.getAttribute("aria-valuetext")).toBe("3%");
      expect(valueOf(thumb)?.textContent).toBe("3%");
    });

    it("writes a range of named steps as each thumb's name joined, and announces each", () => {
      render(<Slider label="Sizes" defaultValue={[1, 3]} min={0} max={4} stepLabels={SIZES} />);
      const low = screen.getByRole("slider", { name: "Sizes minimum" });
      const high = screen.getByRole("slider", { name: "Sizes maximum" });
      expect(valueOf(low)?.textContent).toBe("S–L");
      expect([low, high].map((thumb) => thumb.getAttribute("aria-valuetext"))).toEqual(["S", "L"]);
    });

    it("writes the value by hand with valueText, over stepLabels and format", () => {
      render(
        <Slider
          label="Radius"
          defaultValue={[2]}
          min={0}
          max={4}
          valueText={(v) => `${v * 4} px`}
          stepLabels={SIZES}
          format={{ style: "unit", unit: "percent" }}
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Radius" });
      expect(thumb.getAttribute("aria-valuenow")).toBe("2");
      expect(thumb.getAttribute("aria-valuetext")).toBe("8 px");
      expect(valueOf(thumb)?.textContent).toBe("8 px");
    });

    it("writes a range from each thumb's valueText, and announces each", () => {
      render(<Slider label="Blur" defaultValue={[4, 12]} max={40} valueText={(v) => `${v} px`} />);
      const low = screen.getByRole("slider", { name: "Blur minimum" });
      const high = screen.getByRole("slider", { name: "Blur maximum" });
      expect(valueOf(low)?.textContent).toBe("4 px–12 px");
      expect([low, high].map((thumb) => thumb.getAttribute("aria-valuetext"))).toEqual([
        "4 px",
        "12 px",
      ]);
    });
  });

  describe("inline value", () => {
    it("writes the value with Intl.NumberFormat in the locale, and says it as aria-valuetext", () => {
      render(
        <Slider
          aria-label="Top speed"
          defaultValue={[1.6]}
          max={3}
          step={0.1}
          locale="es-ES"
          format={{ style: "unit", unit: "meter-per-second", maximumFractionDigits: 1 }}
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Top speed" });
      const expected = new Intl.NumberFormat("es-ES", {
        style: "unit",
        unit: "meter-per-second",
        maximumFractionDigits: 1,
      }).format(1.6);
      expect(expected).toContain("1,6");
      expect(valueOf(thumb)?.textContent).toBe(expected);
      // The value repeats what the thumb already says, so it is hidden from assistive technology.
      expect(valueOf(thumb)?.getAttribute("aria-hidden")).toBe("true");
      expect(thumb.getAttribute("aria-valuenow")).toBe("1.6");
      expect(thumb.getAttribute("aria-valuetext")).toBe(expected);
    });

    it("follows the value as the keyboard moves it, uncontrolled", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Slider
          aria-label="Reserve"
          defaultValue={[40]}
          step={5}
          format={{ style: "unit", unit: "percent" }}
          locale="en-US"
          onValueChange={onValueChange}
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Reserve" });
      thumb.focus();
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenLastCalledWith([45]);
      expect(thumb.getAttribute("aria-valuenow")).toBe("45");
      expect(valueOf(thumb)?.textContent).toBe("45%");
      expect(thumb.getAttribute("aria-valuetext")).toBe("45%");
    });

    it("shows the caller's value when controlled, and only that", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      const { rerender } = render(
        <Slider aria-label="Gain" value={[30]} onValueChange={onValueChange} />,
      );
      const thumb = screen.getByRole("slider", { name: "Gain" });
      thumb.focus();
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenCalledTimes(1);
      expect(onValueChange).toHaveBeenLastCalledWith([31]);
      // Nothing moves until the caller passes the new value.
      expect(thumb.getAttribute("aria-valuenow")).toBe("30");
      expect(valueOf(thumb)?.textContent).toBe("30");
      // A second step starts again from the value shown, not from the refused one.
      await user.keyboard("{ArrowRight}");
      expect(onValueChange).toHaveBeenLastCalledWith([31]);

      rerender(<Slider aria-label="Gain" value={[31]} onValueChange={onValueChange} />);
      expect(thumb.getAttribute("aria-valuenow")).toBe("31");
      expect(valueOf(thumb)?.textContent).toBe("31");
    });

    it("writes a range as one value, its two ends joined", () => {
      render(<Slider aria-label="Window" defaultValue={[8, 18]} max={24} />);
      const [low, high] = screen.getAllByRole("slider");
      expect(valueOf(low)?.textContent).toBe("8–18");
      expect(valueOf(high)).toBe(valueOf(low));
      expect([low, high].map((thumb) => thumb.getAttribute("aria-valuenow"))).toEqual(["8", "18"]);
    });

    it("leaves aria-valuetext to Radix when no format is given", () => {
      render(<Slider aria-label="Plain" defaultValue={[12]} />);
      expect(screen.getByRole("slider", { name: "Plain" }).hasAttribute("aria-valuetext")).toBe(
        false,
      );
    });

    it("writes no value with showValue={false}", () => {
      render(<Slider aria-label="Quiet" defaultValue={[12]} showValue={false} />);
      expect(valueOf(screen.getByRole("slider", { name: "Quiet" }))).toBeNull();
      expect(screen.queryByText("12")).toBeNull();
    });
  });

  describe("invalid and described", () => {
    it("puts aria-invalid and aria-describedby on every thumb, not on the root", () => {
      render(
        <>
          <Slider
            aria-label="Reserve"
            defaultValue={[5, 50]}
            aria-invalid
            aria-describedby="reserve-error"
          />
          <p id="reserve-error">Keep at least 10% in reserve.</p>
        </>,
      );
      const thumbs = screen.getAllByRole("slider");
      for (const thumb of thumbs) {
        expect(thumb.getAttribute("aria-invalid")).toBe("true");
        expect(thumb.getAttribute("aria-describedby")).toBe("reserve-error");
      }
      const root = thumbs[0].closest<HTMLElement>('[data-slot="slider"]')!;
      expect(root.hasAttribute("aria-invalid")).toBe(false);
      expect(root.hasAttribute("aria-describedby")).toBe(false);
    });
  });

  describe("keyboard", () => {
    it("steps by ten with Page Up, Page Down and Shift, and goes to the ends with Home and End", async () => {
      const user = userEvent.setup();
      const onValueCommit = vi.fn();
      render(<Slider aria-label="Level" defaultValue={[50]} onValueCommit={onValueCommit} />);
      const thumb = screen.getByRole("slider", { name: "Level" });
      thumb.focus();
      await user.keyboard("{PageUp}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("60");
      await user.keyboard("{PageDown}{PageDown}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("40");
      await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
      await user.keyboard("{ArrowDown}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("49");
      await user.keyboard("{Home}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("0");
      await user.keyboard("{End}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("100");
      // A key commits at once: there is no release to wait for.
      expect(onValueCommit).toHaveBeenLastCalledWith([100]);
      // Nothing changes past the end, and nothing is committed.
      onValueCommit.mockClear();
      await user.keyboard("{ArrowRight}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("100");
      expect(onValueCommit).not.toHaveBeenCalled();
    });

    it("raises a vertical slider with Arrow Up", async () => {
      const user = userEvent.setup();
      render(<Slider aria-label="Mid" orientation="vertical" defaultValue={[30]} />);
      const thumb = screen.getByRole("slider", { name: "Mid" });
      expect(thumb.getAttribute("aria-orientation")).toBe("vertical");
      thumb.focus();
      await user.keyboard("{ArrowUp}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("31");
    });

    it("stops a thumb of a range at its neighbour instead of passing it", async () => {
      const user = userEvent.setup();
      render(<Slider aria-label="Span" defaultValue={[4, 5]} min={1} max={12} />);
      const [low, high] = screen.getAllByRole("slider");
      low.focus();
      await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
      expect(low.getAttribute("aria-valuenow")).toBe("5");
      expect(high.getAttribute("aria-valuenow")).toBe("5");
      // Focus stays on the thumb the reader moved; it does not jump to the other one.
      expect(document.activeElement).toBe(low);
      await user.keyboard("{End}");
      expect(low.getAttribute("aria-valuenow")).toBe("5");

      high.focus();
      await user.keyboard("{Home}");
      expect(high.getAttribute("aria-valuenow")).toBe("5");
      await user.keyboard("{End}");
      expect(high.getAttribute("aria-valuenow")).toBe("12");
    });

    it("keeps minStepsBetweenThumbs between the thumbs of a range", async () => {
      const user = userEvent.setup();
      render(
        <Slider aria-label="Gap" defaultValue={[20, 40]} step={5} minStepsBetweenThumbs={2} />,
      );
      const [low, high] = screen.getAllByRole("slider");
      low.focus();
      await user.keyboard("{End}");
      expect(low.getAttribute("aria-valuenow")).toBe("30");
      expect(high.getAttribute("aria-valuenow")).toBe("40");
    });

    it("stops at a neighbour on a decimal step without a floating-point remainder", async () => {
      const user = userEvent.setup();
      render(
        <Slider
          aria-label="Band"
          defaultValue={[0.1, 0.5]}
          max={1}
          step={0.1}
          minStepsBetweenThumbs={2}
        />,
      );
      const [, high] = screen.getAllByRole("slider");
      high.focus();
      await user.keyboard("{Home}");
      expect(high.getAttribute("aria-valuenow")).toBe("0.3");
    });

    it("does nothing on a disabled slider", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(
        <Slider aria-label="Off" defaultValue={[40]} disabled onValueChange={onValueChange} />,
      );
      const thumb = screen.getByRole("slider", { name: "Off" });
      expect(thumb.hasAttribute("tabindex")).toBe(false);
      fireEvent.keyDown(thumb, { key: "ArrowRight" });
      expect(onValueChange).not.toHaveBeenCalled();
      await user.keyboard("{End}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("40");
    });
  });

  describe("pointer", () => {
    /** A horizontal slider 212px wide at x 0: a thumb's centre runs from 6 to 206, 2px a step. */
    function lay(root: HTMLElement) {
      root.getBoundingClientRect = () =>
        ({
          left: 0,
          right: 212,
          top: 0,
          bottom: 32,
          width: 212,
          height: 32,
          x: 0,
          y: 0,
        }) as DOMRect;
    }
    const at = (value: number) => 6 + value * 2;
    /** A vertical slider 212px tall from y 0: a value's centre is `at(value)` up from the bottom. */
    function layColumn(root: HTMLElement) {
      root.getBoundingClientRect = () =>
        ({
          left: 0,
          right: 48,
          top: 0,
          bottom: 212,
          width: 48,
          height: 212,
          x: 0,
          y: 0,
        }) as DOMRect;
    }
    const up = (value: number) => 212 - at(value);
    const mouse = { pointerType: "mouse", button: 0 };
    const rootOf = (thumb: HTMLElement) => thumb.closest<HTMLElement>('[data-slot="slider"]')!;

    it("grows from the right when inverted: a press and Arrow Right both read that way", async () => {
      const user = userEvent.setup();
      render(<Slider aria-label="Flip" defaultValue={[50]} inverted />);
      const thumb = screen.getByRole("slider", { name: "Flip" });
      lay(rootOf(thumb));
      fireEvent.pointerDown(rootOf(thumb), { ...mouse, pointerId: 1, clientX: at(25) });
      fireEvent.pointerUp(rootOf(thumb), { ...mouse, pointerId: 1, clientX: at(25) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("75");
      thumb.focus();
      await user.keyboard("{ArrowRight}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("74");
      await user.keyboard("{ArrowLeft}{ArrowLeft}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("76");
    });

    it("grows from the right in a right-to-left page: Arrow Left raises it", async () => {
      const user = userEvent.setup();
      render(<Slider aria-label="Rtl" defaultValue={[50]} dir="rtl" />);
      const thumb = screen.getByRole("slider", { name: "Rtl" });
      lay(rootOf(thumb));
      fireEvent.pointerDown(rootOf(thumb), { ...mouse, pointerId: 1, clientX: at(25) });
      fireEvent.pointerUp(rootOf(thumb), { ...mouse, pointerId: 1, clientX: at(25) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("75");
      thumb.focus();
      await user.keyboard("{ArrowLeft}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("76");
      await user.keyboard("{ArrowRight}{ArrowRight}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("74");
    });

    it("reads a vertical press from the bottom, and from the top when inverted", async () => {
      const user = userEvent.setup();
      const { unmount } = render(
        <Slider aria-label="Column" orientation="vertical" defaultValue={[50]} />,
      );
      let thumb = screen.getByRole("slider", { name: "Column" });
      layColumn(rootOf(thumb));
      fireEvent.pointerDown(rootOf(thumb), {
        ...mouse,
        pointerId: 1,
        clientX: 24,
        clientY: up(30),
      });
      expect(thumb.getAttribute("aria-valuenow")).toBe("30");
      fireEvent.pointerMove(rootOf(thumb), {
        ...mouse,
        pointerId: 1,
        clientX: 24,
        clientY: up(80),
      });
      expect(thumb.getAttribute("aria-valuenow")).toBe("80");
      fireEvent.pointerUp(rootOf(thumb), { ...mouse, pointerId: 1 });
      unmount();

      render(<Slider aria-label="Down" orientation="vertical" inverted defaultValue={[50]} />);
      thumb = screen.getByRole("slider", { name: "Down" });
      layColumn(rootOf(thumb));
      fireEvent.pointerDown(rootOf(thumb), {
        ...mouse,
        pointerId: 1,
        clientX: 24,
        clientY: up(30),
      });
      fireEvent.pointerUp(rootOf(thumb), { ...mouse, pointerId: 1 });
      expect(thumb.getAttribute("aria-valuenow")).toBe("70");
      // From the top, Arrow Up lowers the value and Arrow Down raises it.
      thumb.focus();
      await user.keyboard("{ArrowUp}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("69");
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("71");
    });

    it("ends a drag on pointercancel and on a lost capture, and commits what it shows", () => {
      const onValueCommit = vi.fn();
      render(<Slider aria-label="Cut" defaultValue={[10]} onValueCommit={onValueCommit} />);
      const thumb = screen.getByRole("slider", { name: "Cut" });
      const root = rootOf(thumb);
      lay(root);
      fireEvent.pointerDown(root, { ...mouse, pointerId: 1, clientX: at(20) });
      fireEvent.pointerMove(root, { ...mouse, pointerId: 1, clientX: at(60) });
      fireEvent.pointerCancel(root, { ...mouse, pointerId: 1 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
      expect(root.hasAttribute("data-held")).toBe(false);
      expect(onValueCommit.mock.calls).toEqual([[[60]]]);
      // The cancelled pointer moves nothing any more.
      fireEvent.pointerMove(root, { ...mouse, pointerId: 1, clientX: at(90) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("60");

      fireEvent.pointerDown(root, { ...mouse, pointerId: 2, clientX: at(40) });
      expect(root.hasAttribute("data-dragging")).toBe(true);
      fireEvent.lostPointerCapture(root, { pointerId: 2 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
      fireEvent.pointerMove(root, { ...mouse, pointerId: 2, clientX: at(90) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("40");
      expect(onValueCommit).toHaveBeenLastCalledWith([40]);
    });

    it("ignores a second pointer while one drags", () => {
      const onValueCommit = vi.fn();
      render(<Slider aria-label="One" defaultValue={[20, 80]} onValueCommit={onValueCommit} />);
      const [low, high] = screen.getAllByRole("slider");
      const root = rootOf(low);
      lay(root);
      fireEvent.pointerDown(root, { ...mouse, pointerId: 1, clientX: at(30) });
      expect(low.getAttribute("aria-valuenow")).toBe("30");
      // A second finger near the upper thumb neither moves it nor takes the drag.
      fireEvent.pointerDown(root, {
        pointerType: "touch",
        button: 0,
        pointerId: 2,
        clientX: at(90),
      });
      fireEvent.pointerMove(root, { pointerType: "touch", pointerId: 2, clientX: at(95) });
      fireEvent.pointerUp(root, { pointerType: "touch", pointerId: 2, clientX: at(95) });
      expect(high.getAttribute("aria-valuenow")).toBe("80");
      expect(onValueCommit).not.toHaveBeenCalled();
      fireEvent.pointerMove(root, { ...mouse, pointerId: 1, clientX: at(50) });
      expect(low.getAttribute("aria-valuenow")).toBe("50");
      fireEvent.pointerUp(root, { ...mouse, pointerId: 1 });
      expect(onValueCommit.mock.calls).toEqual([[[50, 80]]]);
    });

    it("commits the value a controlled slider shows, not one it refused", async () => {
      const onValueCommit = vi.fn();
      function Clamped() {
        const [value, setValue] = useState([20]);
        return (
          <Slider
            aria-label="Clamped"
            value={value}
            onValueChange={([next]) => setValue([Math.min(next, 50)])}
            onValueCommit={onValueCommit}
          />
        );
      }
      render(<Clamped />);
      const thumb = screen.getByRole("slider", { name: "Clamped" });
      const root = rootOf(thumb);
      lay(root);
      fireEvent.pointerDown(root, { ...mouse, pointerId: 1, clientX: at(30) });
      fireEvent.pointerMove(root, { ...mouse, pointerId: 1, clientX: at(80) });
      fireEvent.pointerUp(root, { ...mouse, pointerId: 1, clientX: at(80) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
      expect(onValueCommit.mock.calls).toEqual([[[50]]]);

      // A key the caller refuses outright commits nothing.
      onValueCommit.mockClear();
      thumb.focus();
      await userEvent.setup().keyboard("{End}");
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
      expect(onValueCommit).not.toHaveBeenCalled();
    });

    it("puts the value where a press lands, follows a drag, and commits once on release", () => {
      const onValueChange = vi.fn();
      const onValueCommit = vi.fn();
      render(
        <Slider
          aria-label="Scrub"
          defaultValue={[10]}
          onValueChange={onValueChange}
          onValueCommit={onValueCommit}
        />,
      );
      const thumb = screen.getByRole("slider", { name: "Scrub" });
      const root = thumb.closest<HTMLElement>('[data-slot="slider"]')!;
      lay(root);
      fireEvent.pointerDown(root, {
        pointerId: 1,
        button: 0,
        pointerType: "mouse",
        clientX: at(25),
      });
      expect(thumb.getAttribute("aria-valuenow")).toBe("25");
      expect(document.activeElement).toBe(thumb);
      fireEvent.pointerMove(root, { pointerId: 1, pointerType: "mouse", clientX: at(70) });
      expect(thumb.getAttribute("aria-valuenow")).toBe("70");
      expect(onValueCommit).not.toHaveBeenCalled();
      fireEvent.pointerUp(root, { pointerId: 1, pointerType: "mouse", clientX: at(70) });
      expect(onValueChange.mock.calls).toEqual([[[25]], [[70]]]);
      expect(onValueCommit).toHaveBeenCalledTimes(1);
      expect(onValueCommit).toHaveBeenLastCalledWith([70]);
    });

    it("moves the nearest thumb of a range, and stops it at the other", () => {
      render(<Slider aria-label="Band" defaultValue={[20, 60]} />);
      const [low, high] = screen.getAllByRole("slider");
      const root = low.closest<HTMLElement>('[data-slot="slider"]')!;
      lay(root);
      fireEvent.pointerDown(root, {
        pointerId: 1,
        button: 0,
        pointerType: "mouse",
        clientX: at(30),
      });
      expect(low.getAttribute("aria-valuenow")).toBe("30");
      fireEvent.pointerMove(root, { pointerId: 1, pointerType: "mouse", clientX: at(90) });
      expect(low.getAttribute("aria-valuenow")).toBe("60");
      expect(high.getAttribute("aria-valuenow")).toBe("60");
      fireEvent.pointerUp(root, { pointerId: 1, pointerType: "mouse" });
    });

    it("waits 4px before a touch drags, leaves a vertical swipe to the page, and sets a tap on release", () => {
      render(<Slider aria-label="Touch" defaultValue={[50]} />);
      const thumb = screen.getByRole("slider", { name: "Touch" });
      const root = thumb.closest<HTMLElement>('[data-slot="slider"]')!;
      lay(root);
      const touch = { pointerId: 7, pointerType: "touch" };
      fireEvent.pointerDown(root, { ...touch, button: 0, clientX: at(50), clientY: 16 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
      fireEvent.pointerMove(root, { ...touch, clientX: at(50) + 3, clientY: 16 });
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
      // More across than along: the page's scroll, which then cancels the pointer.
      fireEvent.pointerMove(root, { ...touch, clientX: at(50) + 5, clientY: 40 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
      fireEvent.pointerCancel(root, touch);
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");

      // A drag along the slider, past the slop.
      fireEvent.pointerDown(root, { ...touch, button: 0, clientX: at(50), clientY: 16 });
      fireEvent.pointerMove(root, { ...touch, clientX: at(60), clientY: 17 });
      expect(root.hasAttribute("data-dragging")).toBe(true);
      expect(thumb.getAttribute("aria-valuenow")).toBe("60");
      fireEvent.pointerUp(root, { ...touch, clientX: at(60) });
      expect(root.hasAttribute("data-dragging")).toBe(false);

      // A tap sets the value on release.
      fireEvent.pointerDown(root, { ...touch, button: 0, clientX: at(20), clientY: 16 });
      expect(thumb.getAttribute("aria-valuenow")).toBe("60");
      fireEvent.pointerUp(root, { ...touch, clientX: at(20), clientY: 16 });
      expect(thumb.getAttribute("aria-valuenow")).toBe("20");
    });

    // CI (PR #295, run 51293174115): a vertical swipe the browser did not take as a pan ended in a
    // pointerup, not a pointercancel, and was taken for a tap: the value jumped to where it began.
    it("keeps a swipe across the axis the page's, even when no pointercancel ends it", () => {
      const onValueChange = vi.fn();
      render(<Slider aria-label="Swipe" defaultValue={[50]} onValueChange={onValueChange} />);
      const thumb = screen.getByRole("slider", { name: "Swipe" });
      const root = thumb.closest<HTMLElement>('[data-slot="slider"]')!;
      lay(root);
      const touch = { pointerId: 9, pointerType: "touch" };
      fireEvent.pointerDown(root, { ...touch, button: 0, clientX: at(30), clientY: 16 });
      fireEvent.pointerMove(root, { ...touch, clientX: at(30), clientY: 40 });
      fireEvent.pointerMove(root, { ...touch, clientX: at(30), clientY: 120 });
      // Then sideways along the slider: the gesture is still the page's, not a drag.
      fireEvent.pointerMove(root, { ...touch, clientX: at(80), clientY: 120 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
      fireEvent.pointerUp(root, { ...touch, clientX: at(80), clientY: 120 });
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
      expect(onValueChange).not.toHaveBeenCalled();
      expect(root.hasAttribute("data-held")).toBe(false);
    });

    it("marks the slider as dragged from pointer down until the pointer is released", () => {
      const onPointerDown = vi.fn();
      render(<Slider aria-label="Drag" defaultValue={[50]} onPointerDown={onPointerDown} />);
      const thumb = screen.getByRole("slider", { name: "Drag" });
      const root = thumb.closest<HTMLElement>('[data-slot="slider"]')!;
      expect(root.hasAttribute("data-dragging")).toBe(false);
      fireEvent.pointerDown(thumb, { pointerId: 1, button: 0 });
      expect(onPointerDown).toHaveBeenCalledTimes(1);
      expect(root.hasAttribute("data-dragging")).toBe(true);
      fireEvent.lostPointerCapture(thumb, { pointerId: 1 });
      expect(root.hasAttribute("data-dragging")).toBe(false);

      // A drag whose capture loss never reaches the root still ends on pointer up.
      fireEvent.pointerDown(thumb, { pointerId: 2, button: 0 });
      expect(root.hasAttribute("data-dragging")).toBe(true);
      fireEvent.pointerUp(thumb, { pointerId: 2 });
      expect(root.hasAttribute("data-dragging")).toBe(false);
    });

    it("does not mark a secondary-button press as a drag", () => {
      render(<Slider aria-label="Menu" defaultValue={[50]} />);
      const thumb = screen.getByRole("slider", { name: "Menu" });
      fireEvent.pointerDown(thumb, { pointerId: 1, button: 2 });
      expect(thumb.closest('[data-slot="slider"]')?.hasAttribute("data-dragging")).toBe(false);
      expect(thumb.getAttribute("aria-valuenow")).toBe("50");
    });

    it("does not mark a drag the caller prevented, nor one on a disabled slider", () => {
      const { rerender } = render(
        <Slider
          aria-label="Held"
          defaultValue={[50]}
          onPointerDown={(event) => event.preventDefault()}
        />,
      );
      const root = () => screen.getByRole("slider").closest<HTMLElement>('[data-slot="slider"]')!;
      fireEvent.pointerDown(screen.getByRole("slider"), { pointerId: 1 });
      expect(root().hasAttribute("data-dragging")).toBe(false);

      rerender(<Slider aria-label="Held" defaultValue={[50]} disabled />);
      fireEvent.pointerDown(root(), { pointerId: 1 });
      expect(root().hasAttribute("data-dragging")).toBe(false);
    });
  });
});
