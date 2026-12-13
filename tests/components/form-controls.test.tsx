/**
 * Checkbox, Switch and Slider: the three controls whose state is only ever an `aria-*` attribute
 * on an element that is not a native input, so a screen reader loses them silently when that
 * attribute stops moving. Tested by role and value, never by class string.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  describe("value bubble", () => {
    const valueOf = (thumb: HTMLElement) =>
      thumb.querySelector<HTMLElement>('[data-slot="slider-value"]');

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
      // The bubble repeats what the thumb already says, so it is hidden from assistive technology.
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

      rerender(<Slider aria-label="Gain" value={[31]} onValueChange={onValueChange} />);
      expect(thumb.getAttribute("aria-valuenow")).toBe("31");
      expect(valueOf(thumb)?.textContent).toBe("31");
    });

    it("gives each thumb of a range its own bubble", () => {
      render(<Slider aria-label="Window" defaultValue={[8, 18]} max={24} />);
      expect(screen.getAllByRole("slider").map((thumb) => valueOf(thumb)?.textContent)).toEqual([
        "8",
        "18",
      ]);
    });

    it("leaves aria-valuetext to Radix when no format is given", () => {
      render(<Slider aria-label="Plain" defaultValue={[12]} />);
      expect(screen.getByRole("slider", { name: "Plain" }).hasAttribute("aria-valuetext")).toBe(
        false,
      );
    });

    it("draws no bubble with showValue={false}", () => {
      render(<Slider aria-label="Quiet" defaultValue={[12]} showValue={false} />);
      expect(valueOf(screen.getByRole("slider", { name: "Quiet" }))).toBeNull();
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
