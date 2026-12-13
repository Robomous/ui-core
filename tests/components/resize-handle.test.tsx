/**
 * ResizeHandle, checked against the WAI-ARIA Window Splitter pattern by hand: `checkPattern` has
 * no splitter pattern. Two deviations from the APG are decisions, held here:
 *
 * - Enter resets to `resetValue`, unless the handle is `collapsible`: then it collapses the pane
 *   and restores it, as the APG's splitter does.
 * - `aria-valuenow` is the panel's size in pixels, with an `aria-valuetext`, not a percentage.
 *
 * Pointer drags are driven with `fireEvent` and real animation frames: `onValueChange` reports
 * once per frame while dragging, and the drag's end flushes the last value synchronously.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../src/components/dialog";
import { ResizeHandle } from "../../src/components/resize-handle";

type HandleProps = Partial<React.ComponentProps<typeof ResizeHandle>>;

function Handle(props: HandleProps) {
  return (
    <>
      <aside id="details" />
      <ResizeHandle
        controls="details"
        aria-label="Resize details"
        defaultValue={400}
        min={200}
        max={800}
        {...props}
      />
    </>
  );
}

const handle = () => screen.getByRole("separator", { name: "Resize details" });
const now = () => Number(handle().getAttribute("aria-valuenow"));

/** Resolves after the next animation frame, when a drag's pending value has been reported. */
const nextFrame = () =>
  act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));

describe("ResizeHandle: semantics", () => {
  it("is a focusable, named separator that announces the panel's size and range", () => {
    render(<Handle />);
    const separator = handle();
    expect(separator.getAttribute("tabindex")).toBe("0");
    expect(separator.getAttribute("aria-orientation")).toBe("vertical");
    expect(separator.getAttribute("aria-controls")).toBe("details");
    expect(separator.getAttribute("aria-valuenow")).toBe("400");
    expect(separator.getAttribute("aria-valuemin")).toBe("200");
    expect(separator.getAttribute("aria-valuemax")).toBe("800");
    expect(separator.getAttribute("aria-valuetext")).toBe("400 pixels");
    expect(separator.getAttribute("data-slot")).toBe("resize-handle");
    expect(document.getElementById(separator.getAttribute("aria-controls")!)).not.toBeNull();
  });

  it("draws its line as decoration, hidden from assistive technology", () => {
    render(<Handle />);
    const line = handle().querySelector('[data-slot="resize-handle-line"]');
    expect(line?.getAttribute("aria-hidden")).toBe("true");
  });

  it("reads its value text from getValueText", () => {
    render(<Handle getValueText={(size) => `${size} px de ancho`} />);
    expect(handle().getAttribute("aria-valuetext")).toBe("400 px de ancho");
  });

  it("merges className and passes other props through", () => {
    render(<Handle className="custom" id="the-handle" data-testid="h" />);
    expect(handle().classList.contains("custom")).toBe(true);
    expect(handle().getAttribute("id")).toBe("the-handle");
    expect(handle().getAttribute("data-slot")).toBe("resize-handle");
  });

  it("a horizontal handle says so", () => {
    render(<Handle orientation="horizontal" />);
    expect(handle().getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("a ceiling below the minimum gives way to the minimum", () => {
    render(<Handle defaultValue={200} max={() => 120} />);
    expect(handle().getAttribute("aria-valuemax")).toBe("200");
  });

  it("without a value of either kind, starts from the panel's measured size", () => {
    const rect = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue({ width: 512.4, height: 300 } as DOMRect);
    render(<Handle defaultValue={undefined} />);
    expect(handle().getAttribute("aria-valuenow")).toBe("512");
    rect.mockRestore();
  });
});

describe("ResizeHandle: keyboard", () => {
  it("moves by step with the arrows along its axis, and by largeStep with Shift", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<Handle onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    handle().focus();

    await user.keyboard("{ArrowRight}");
    expect(now()).toBe(416);
    expect(onValueChange).toHaveBeenLastCalledWith(416, { reason: "keyboard" });
    expect(onValueCommit).toHaveBeenLastCalledWith(416, { reason: "keyboard" });

    await user.keyboard("{ArrowLeft}");
    expect(now()).toBe(400);

    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(now()).toBe(464);
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(now()).toBe(400);

    // One change and one commit per key press.
    expect(onValueChange).toHaveBeenCalledTimes(4);
    expect(onValueCommit).toHaveBeenCalledTimes(4);
    expect(handle().getAttribute("aria-valuetext")).toBe("400 pixels");
  });

  it("honours custom step and largeStep", async () => {
    const user = userEvent.setup();
    render(<Handle step={10} largeStep={100} />);
    handle().focus();
    await user.keyboard("{ArrowRight}");
    expect(now()).toBe(410);
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(now()).toBe(510);
  });

  it("ignores the arrows across its axis, and keys it has no use for", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Handle onValueChange={onValueChange} />);
    handle().focus();
    await user.keyboard("{ArrowUp}{ArrowDown}{a}{Escape}");
    expect(now()).toBe(400);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("Home goes to min and End to the ceiling", async () => {
    const user = userEvent.setup();
    const onValueCommit = vi.fn();
    render(<Handle onValueCommit={onValueCommit} />);
    handle().focus();
    await user.keyboard("{Home}");
    expect(now()).toBe(200);
    expect(onValueCommit).toHaveBeenLastCalledWith(200, { reason: "keyboard" });
    await user.keyboard("{End}");
    expect(now()).toBe(800);
    expect(onValueCommit).toHaveBeenLastCalledWith(800, { reason: "keyboard" });
  });

  it("clamps to the range, and reports nothing when a key cannot move it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(
      <Handle defaultValue={790} onValueChange={onValueChange} onValueCommit={onValueCommit} />,
    );
    handle().focus();
    await user.keyboard("{ArrowRight}");
    expect(now()).toBe(800);
    await user.keyboard("{ArrowRight}{End}");
    expect(now()).toBe(800);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledTimes(1);

    await user.keyboard("{Home}{ArrowLeft}");
    expect(now()).toBe(200);
    expect(onValueChange).toHaveBeenCalledTimes(2);
  });

  it("Enter resets to resetValue, which defaults to defaultValue", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const { unmount } = render(
      <Handle onValueChange={onValueChange} onValueCommit={onValueCommit} />,
    );
    handle().focus();
    await user.keyboard("{End}{Enter}");
    expect(now()).toBe(400);
    expect(onValueChange).toHaveBeenLastCalledWith(400, { reason: "reset" });
    expect(onValueCommit).toHaveBeenLastCalledWith(400, { reason: "reset" });
    unmount();

    render(<Handle resetValue={560} />);
    handle().focus();
    await user.keyboard("{Enter}");
    expect(now()).toBe(560);
  });

  it("Enter does nothing, and is not claimed, when there is nothing to reset to", async () => {
    const onKeyDown = vi.fn();
    render(
      <div onKeyDown={onKeyDown}>
        <Handle defaultValue={undefined} value={300} />
      </div>,
    );
    handle().focus();
    fireEvent.keyDown(handle(), { key: "Enter" });
    expect(now()).toBe(300);
    expect(onKeyDown.mock.calls[0]![0].defaultPrevented).toBe(false);
  });

  it("side='start' mirrors the arrows: the edge moves the way the arrow points", async () => {
    const user = userEvent.setup();
    render(<Handle side="start" />);
    handle().focus();
    await user.keyboard("{ArrowLeft}");
    expect(now()).toBe(416);
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(now()).toBe(384);
  });

  it("mirrors the arrows in a right-to-left page", async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <div dir="rtl">
        <Handle />
      </div>,
    );
    handle().focus();
    await user.keyboard("{ArrowLeft}");
    expect(now()).toBe(416);
    unmount();

    render(
      <div dir="rtl">
        <Handle side="start" />
      </div>,
    );
    handle().focus();
    await user.keyboard("{ArrowRight}");
    expect(now()).toBe(416);
  });

  it("a horizontal handle moves with Up and Down, and does not mirror for right-to-left", async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Handle orientation="horizontal" />
      </div>,
    );
    handle().focus();
    await user.keyboard("{ArrowDown}");
    expect(now()).toBe(416);
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(now()).toBe(384);
    await user.keyboard("{ArrowLeft}{ArrowRight}");
    expect(now()).toBe(384);
  });

  it("reads a ceiling given as a function on every key press", async () => {
    const user = userEvent.setup();
    let ceiling = 600;
    render(<Handle max={() => ceiling} />);
    handle().focus();
    await user.keyboard("{End}");
    expect(now()).toBe(600);
    expect(handle().getAttribute("aria-valuemax")).toBe("600");

    ceiling = 700;
    await user.keyboard("{End}");
    expect(now()).toBe(700);
    expect(handle().getAttribute("aria-valuemax")).toBe("700");

    ceiling = 500;
    await user.keyboard("{ArrowLeft}");
    expect(now()).toBe(500);
  });

  it("reads the ceiling again when the window resizes", () => {
    let ceiling = 600;
    render(<Handle max={() => ceiling} />);
    expect(handle().getAttribute("aria-valuemax")).toBe("600");
    ceiling = 450;
    act(() => {
      window.dispatchEvent(new Event("resize"));
    });
    expect(handle().getAttribute("aria-valuemax")).toBe("450");
  });

  it("leaves a key held with Alt, Control or Meta to the browser", () => {
    const onValueChange = vi.fn();
    render(<Handle onValueChange={onValueChange} resetValue={600} />);
    handle().focus();
    for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
      for (const key of ["ArrowLeft", "ArrowRight", "Home", "End", "Enter"]) {
        const event = fireEvent.keyDown(handle(), { key, [modifier]: true });
        expect(event, `${modifier} + ${key} is not claimed`).toBe(true);
      }
    }
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
  });

  it("End does nothing when the ceiling is not a number", () => {
    const onValueChange = vi.fn();
    render(<Handle max={() => Number.POSITIVE_INFINITY} onValueChange={onValueChange} />);
    handle().focus();
    fireEvent.keyDown(handle(), { key: "End" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
    expect(handle().hasAttribute("aria-valuemax")).toBe(false);
  });

  it("respects a caller's onKeyDown that prevents the default", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Handle onKeyDown={(event) => event.preventDefault()} onValueChange={onValueChange} />);
    handle().focus();
    await user.keyboard("{ArrowRight}{End}{Enter}");
    expect(now()).toBe(400);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("ResizeHandle: controlled and uncontrolled", () => {
  it("uncontrolled: defaultValue seeds the value, and the handle holds what it changes to", async () => {
    const user = userEvent.setup();
    render(<Handle defaultValue={300} />);
    expect(now()).toBe(300);
    handle().focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(now()).toBe(332);
  });

  it("controlled: value wins, and only changes when the parent applies it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Handle defaultValue={undefined} value={300} onValueChange={onValueChange} />,
    );
    handle().focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(316, { reason: "keyboard" });
    expect(now()).toBe(300);

    rerender(<Handle defaultValue={undefined} value={316} onValueChange={onValueChange} />);
    expect(now()).toBe(316);
  });

  it("controlled through state: each key moves from the value the parent holds", async () => {
    const user = userEvent.setup();
    function Parent() {
      const [width, setWidth] = React.useState(300);
      return (
        <>
          <Handle defaultValue={undefined} value={width} onValueChange={setWidth} />
          <output>{width}</output>
        </>
      );
    }
    render(<Parent />);
    handle().focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{Shift>}{ArrowLeft}{/Shift}");
    expect(now()).toBe(268);
    expect(screen.getByRole("status").textContent).toBe("268");
  });
});

describe("ResizeHandle: pointer", () => {
  it("follows a drag, reporting per frame, and commits once when the pointer is released", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<Handle onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    const separator = handle();

    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    expect(separator.hasAttribute("data-dragging")).toBe(true);
    expect(document.documentElement.getAttribute("data-resize-handle-dragging")).toBe("vertical");

    // Several moves inside one frame are one report.
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 110 });
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 130 });
    expect(onValueChange).not.toHaveBeenCalled();
    await nextFrame();
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(430, { reason: "drag" });
    expect(now()).toBe(430);
    expect(onValueCommit).not.toHaveBeenCalled();

    // The last move before release is reported at once, then committed.
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 150.6 });
    fireEvent.pointerUp(separator, { pointerId: 1, clientX: 150.6 });
    expect(onValueChange).toHaveBeenLastCalledWith(451, { reason: "drag" });
    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith(451, { reason: "drag" });
    expect(separator.hasAttribute("data-dragging")).toBe(false);
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
  });

  it("clamps a drag to the range", async () => {
    render(<Handle />);
    const separator = handle();
    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: 2000 });
    await nextFrame();
    expect(now()).toBe(800);
    fireEvent.pointerMove(separator, { pointerId: 1, clientX: -2000 });
    fireEvent.pointerUp(separator, { pointerId: 1, clientX: -2000 });
    expect(now()).toBe(200);
  });

  it("follows the pointer the other way for side='start' and in a right-to-left page", () => {
    const { unmount } = render(<Handle side="start" />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 60 });
    expect(now()).toBe(440);
    unmount();

    render(
      <div dir="rtl">
        <Handle />
      </div>,
    );
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 60 });
    expect(now()).toBe(440);
  });

  it("a horizontal handle follows the pointer's vertical movement", () => {
    render(<Handle orientation="horizontal" />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 0, clientY: 100 });
    expect(document.documentElement.getAttribute("data-resize-handle-dragging")).toBe("horizontal");
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 500, clientY: 150 });
    expect(now()).toBe(450);
  });

  it("starts only on the main mouse button", () => {
    const onValueChange = vi.fn();
    render(<Handle onValueChange={onValueChange} />);
    fireEvent.pointerDown(handle(), {
      pointerId: 1,
      pointerType: "mouse",
      button: 2,
      clientX: 100,
    });
    expect(handle().hasAttribute("data-dragging")).toBe(false);
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 200 });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
  });

  it("ignores a second pointer while one drag is in progress", () => {
    render(<Handle />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerDown(handle(), { pointerId: 2, button: 0, clientX: 300 });
    fireEvent.pointerMove(handle(), { pointerId: 2, clientX: 600 });
    fireEvent.pointerUp(handle(), { pointerId: 2, clientX: 600 });
    expect(handle().hasAttribute("data-dragging")).toBe(true);
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 120 });
    expect(now()).toBe(420);
  });

  it("captures the pointer, so the drag survives leaving the grip", () => {
    const capture = vi.spyOn(Element.prototype, "setPointerCapture");
    render(<Handle />);
    fireEvent.pointerDown(handle(), { pointerId: 7, button: 0, clientX: 100 });
    expect(capture).toHaveBeenCalledWith(7);
    fireEvent.pointerUp(handle(), { pointerId: 7, clientX: 100 });
    capture.mockRestore();
  });

  it("pointercancel ends the drag where it is, and commits it", () => {
    const onValueCommit = vi.fn();
    render(<Handle onValueCommit={onValueCommit} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 140 });
    fireEvent.pointerCancel(handle(), { pointerId: 1 });
    expect(handle().hasAttribute("data-dragging")).toBe(false);
    expect(now()).toBe(440);
    expect(onValueCommit).toHaveBeenCalledWith(440, { reason: "drag" });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
  });

  it("Escape during a drag restores the size from before it, and commits nothing", async () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    const outer = vi.fn();
    render(
      <div onKeyDown={outer}>
        <Handle onValueChange={onValueChange} onValueCommit={onValueCommit} />
      </div>,
    );
    handle().focus();
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 180 });
    await nextFrame();
    expect(now()).toBe(480);

    fireEvent.keyDown(handle(), { key: "Escape" });
    expect(now()).toBe(400);
    expect(onValueChange).toHaveBeenLastCalledWith(400, { reason: "cancel" });
    expect(onValueCommit).not.toHaveBeenCalled();
    expect(handle().hasAttribute("data-dragging")).toBe(false);
    // The Escape belonged to the drag, so nothing around the handle hears it.
    expect(outer).not.toHaveBeenCalled();

    // The pointer is still down, but the drag is over.
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 300 });
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 300 });
    expect(now()).toBe(400);
    expect(onValueCommit).not.toHaveBeenCalled();
  });

  it("a press without movement commits nothing", () => {
    const onValueChange = vi.fn();
    const onValueCommit = vi.fn();
    render(<Handle onValueChange={onValueChange} onValueCommit={onValueCommit} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 100 });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(onValueCommit).not.toHaveBeenCalled();
  });

  it("a double click resets", () => {
    const onValueCommit = vi.fn();
    render(<Handle defaultValue={300} resetValue={560} onValueCommit={onValueCommit} />);
    fireEvent.doubleClick(handle());
    expect(now()).toBe(560);
    expect(onValueCommit).toHaveBeenCalledWith(560, { reason: "reset" });
  });

  it("reads a ceiling given as a function when the drag starts", () => {
    let ceiling = 500;
    render(<Handle max={() => ceiling} />);
    ceiling = 650;
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 1000 });
    expect(now()).toBe(650);
  });

  it("unmounting in the middle of a drag leaves the page as it was", () => {
    const { unmount } = render(<Handle />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(true);
    unmount();
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
  });

  it("two handles dragged at once keep the page cursor until the last one ends", () => {
    render(
      <>
        <aside id="a" />
        <ResizeHandle controls="a" aria-label="First" defaultValue={300} max={800} />
        <aside id="b" />
        <ResizeHandle controls="b" aria-label="Second" defaultValue={300} max={800} />
      </>,
    );
    const first = screen.getByRole("separator", { name: "First" });
    const second = screen.getByRole("separator", { name: "Second" });
    fireEvent.pointerDown(first, { pointerId: 1, button: 0, clientX: 0 });
    fireEvent.pointerDown(second, { pointerId: 2, button: 0, clientX: 0 });
    fireEvent.pointerUp(first, { pointerId: 1, clientX: 10 });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(true);
    fireEvent.pointerUp(second, { pointerId: 2, clientX: 20 });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
    expect(first.getAttribute("aria-valuenow")).toBe("310");
    expect(second.getAttribute("aria-valuenow")).toBe("320");
  });

  it("Escape during a drag inside a Dialog restores the size and leaves the Dialog open", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Layout</DialogTitle>
          <DialogDescription>Resize the details pane.</DialogDescription>
          <Handle />
        </DialogContent>
      </Dialog>,
    );
    handle().focus();
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 160 });
    await nextFrame();
    expect(now()).toBe(460);
    fireEvent.keyDown(handle(), { key: "Escape" });
    expect(now()).toBe(400);
    expect(onOpenChange).not.toHaveBeenCalled();

    // Outside a drag, Escape is the Dialog's.
    fireEvent.keyDown(handle(), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("a lost pointer capture ends the drag where it is, and commits it", () => {
    const onValueCommit = vi.fn();
    render(<Handle onValueCommit={onValueCommit} />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 130 });
    fireEvent(handle(), new PointerEvent("lostpointercapture", { bubbles: true, pointerId: 1 }));
    expect(handle().hasAttribute("data-dragging")).toBe(false);
    expect(onValueCommit).toHaveBeenCalledWith(430, { reason: "drag" });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
  });

  it("controlled: a drag reports each frame to the parent, which applies it, then commits once", async () => {
    const onValueCommit = vi.fn();
    function Parent() {
      const [width, setWidth] = React.useState(300);
      return (
        <Handle
          defaultValue={undefined}
          value={width}
          onValueChange={setWidth}
          onValueCommit={onValueCommit}
        />
      );
    }
    render(<Parent />);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 150 });
    await nextFrame();
    expect(now()).toBe(350);
    fireEvent.pointerMove(handle(), { pointerId: 1, clientX: 200 });
    await nextFrame();
    expect(now()).toBe(400);
    expect(onValueCommit).not.toHaveBeenCalled();
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 210 });
    expect(now()).toBe(410);
    expect(onValueCommit).toHaveBeenCalledTimes(1);
    expect(onValueCommit).toHaveBeenCalledWith(410, { reason: "drag" });
  });

  it("calls the caller's pointer, double click and focus handlers, and respects their preventDefault", () => {
    const onFocus = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Handle
        onFocus={onFocus}
        onPointerDown={(event) => event.preventDefault()}
        onDoubleClick={(event) => event.preventDefault()}
        resetValue={600}
        onValueChange={onValueChange}
      />,
    );
    handle().focus();
    expect(onFocus).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(handle(), { pointerId: 1, button: 0, clientX: 100 });
    expect(handle().hasAttribute("data-dragging")).toBe(false);
    fireEvent.pointerUp(handle(), { pointerId: 1, clientX: 200 });
    fireEvent.doubleClick(handle());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
  });
});

describe("ResizeHandle: disabled", () => {
  it("is announced as disabled, leaves the tab order, and ignores keys and the pointer", () => {
    const onValueChange = vi.fn();
    render(<Handle disabled resetValue={600} onValueChange={onValueChange} />);
    const separator = handle();
    expect(separator.getAttribute("aria-disabled")).toBe("true");
    expect(separator.getAttribute("tabindex")).toBe("-1");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    fireEvent.keyDown(separator, { key: "Enter" });
    fireEvent.pointerDown(separator, { pointerId: 1, button: 0, clientX: 100 });
    fireEvent.pointerUp(separator, { pointerId: 1, clientX: 200 });
    fireEvent.doubleClick(separator);
    expect(separator.hasAttribute("data-dragging")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
  });
});

describe("ResizeHandle: collapse", () => {
  const collapse = () => screen.getByRole("button", { name: "Collapse details" });
  const expand = () => screen.getByRole("button", { name: "Expand details" });
  const labels = { collapseLabel: "Collapse details", expandLabel: "Expand details" };

  it("has no collapse button, and Enter still resets, unless it is collapsible", async () => {
    const onValueChange = vi.fn();
    render(<Handle onValueChange={onValueChange} defaultValue={400} resetValue={300} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(handle().hasAttribute("data-collapsed")).toBe(false);
    handle().focus();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(300, { reason: "reset" });
  });

  it("a named button collapses the panel and restores it at the size it had", async () => {
    const onCollapsedChange = vi.fn();
    render(<Handle collapsible {...labels} onCollapsedChange={onCollapsedChange} />);
    expect(collapse().getAttribute("type")).toBe("button");
    expect(collapse().getAttribute("aria-expanded")).toBe("true");
    expect(collapse().getAttribute("aria-controls")).toBe("details");
    expect(collapse().dataset.slot).toBe("resize-handle-collapse");

    await userEvent.click(collapse());
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    expect(expand().getAttribute("aria-expanded")).toBe("false");
    expect(handle().hasAttribute("data-collapsed")).toBe(true);
    // A collapsed panel is at the bottom of the range, and says so in words.
    expect(now()).toBe(200);
    expect(handle().getAttribute("aria-valuetext")).toBe("Collapsed");

    await userEvent.click(expand());
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(now()).toBe(400);
    expect(handle().getAttribute("aria-valuetext")).toBe("400 pixels");
    expect(collapse().getAttribute("aria-expanded")).toBe("true");
  });

  it("names its button in English when it is not told", async () => {
    render(<Handle collapsible />);
    await userEvent.click(screen.getByRole("button", { name: "Collapse panel" }));
    expect(screen.getByRole("button", { name: "Expand panel" })).toBeTruthy();
  });

  it("Enter collapses and restores, as in the APG's splitter, instead of resetting", async () => {
    const onValueChange = vi.fn();
    const onCollapsedChange = vi.fn();
    render(
      <Handle
        collapsible
        {...labels}
        resetValue={300}
        onValueChange={onValueChange}
        onCollapsedChange={onCollapsedChange}
      />,
    );
    handle().focus();
    await userEvent.keyboard("{Enter}");
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    expect(handle().getAttribute("aria-valuetext")).toBe("Collapsed");
    await userEvent.keyboard("{Enter}");
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(now()).toBe(400);
  });

  it("while collapsed, the arrows, Home, End, a drag and a double click leave the size alone", async () => {
    const onValueChange = vi.fn();
    render(<Handle collapsible {...labels} defaultCollapsed onValueChange={onValueChange} />);
    expect(handle().hasAttribute("data-collapsed")).toBe(true);
    handle().focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowRight}{Home}{End}");
    fireEvent.doubleClick(handle());
    fireEvent.pointerDown(handle(), {
      pointerId: 1,
      button: 0,
      pointerType: "mouse",
      clientX: 100,
    });
    expect(document.documentElement.hasAttribute("data-resize-handle-dragging")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
    await userEvent.click(expand());
    expect(now()).toBe(400);
  });

  it("controlled: collapsed wins, and changes only when the parent applies it", async () => {
    const onCollapsedChange = vi.fn();
    const { rerender } = render(
      <Handle collapsible {...labels} collapsed={false} onCollapsedChange={onCollapsedChange} />,
    );
    await userEvent.click(collapse());
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(collapse().getAttribute("aria-expanded")).toBe("true");
    rerender(<Handle collapsible {...labels} collapsed onCollapsedChange={onCollapsedChange} />);
    expect(expand().getAttribute("aria-expanded")).toBe("false");
    expect(handle().getAttribute("aria-valuetext")).toBe("Collapsed");
  });

  it("tells getValueText whether the panel is collapsed", () => {
    render(
      <Handle
        collapsible
        defaultCollapsed
        getValueText={(size, { collapsed }) => (collapsed ? "Plegado" : `${size} px`)}
      />,
    );
    expect(handle().getAttribute("aria-valuetext")).toBe("Plegado");
  });

  it("controlled: Enter asks for the change, and the parent decides", async () => {
    const onCollapsedChange = vi.fn();
    render(
      <Handle collapsible {...labels} collapsed={false} onCollapsedChange={onCollapsedChange} />,
    );
    handle().focus();
    await userEvent.keyboard("{Enter}");
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(handle().hasAttribute("data-collapsed")).toBe(false);
  });

  it("toggles once for a held Enter, not on every repeat", () => {
    const onCollapsedChange = vi.fn();
    render(<Handle collapsible {...labels} onCollapsedChange={onCollapsedChange} />);
    fireEvent.keyDown(handle(), { key: "Enter" });
    fireEvent.keyDown(handle(), { key: "Enter", repeat: true });
    fireEvent.keyDown(handle(), { key: "Enter", repeat: true });
    expect(onCollapsedChange).toHaveBeenCalledTimes(1);
  });

  it("puts the handle and its button in a seam, and className and other props on the handle", () => {
    const { rerender } = render(<Handle className="custom" id="the-handle" />);
    expect(document.querySelector('[data-slot="resize-handle-seam"]')).toBeNull();
    rerender(<Handle collapsible {...labels} className="custom" id="the-handle" />);
    const seam = document.querySelector('[data-slot="resize-handle-seam"]')!;
    expect(seam.contains(handle())).toBe(true);
    expect(seam.contains(collapse())).toBe(true);
    expect(handle().classList.contains("custom")).toBe(true);
    expect(handle().id).toBe("the-handle");
    expect(seam.classList.contains("custom")).toBe(false);
  });

  it("ignores defaultCollapsed and collapsed without collapsible", () => {
    render(<Handle defaultCollapsed collapsed />);
    expect(handle().hasAttribute("data-collapsed")).toBe(false);
    expect(now()).toBe(400);
  });

  it("tells getValueText the panel is open, too", () => {
    const getValueText = vi.fn((size: number) => `${size} px`);
    render(<Handle collapsible getValueText={getValueText} />);
    expect(getValueText).toHaveBeenLastCalledWith(400, { collapsed: false });
  });

  it("a disabled handle disables its button too", () => {
    render(<Handle collapsible {...labels} disabled />);
    expect((collapse() as HTMLButtonElement).disabled).toBe(true);
  });
});
