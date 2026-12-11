/**
 * NumberStepper over Base UI's NumberField, checked against the WAI-ARIA Spin Button pattern by
 * hand: `checkPattern` has no spin button pattern. Four decisions are held here so a change to
 * the primitive, or to the wrapper, cannot undo them silently:
 *
 * - The input is a `textbox` with `aria-roledescription="Number field"`, never `role="spinbutton"`
 *   with `aria-valuenow`. Base UI 1.7.0 chooses that, and the wrapper keeps it (see the "Spin
 *   Button deviation" test).
 * - Escape does not revert a draft, and does not claim the key, so a Dialog around the field
 *   still closes on it.
 * - Enter commits, which the primitive does not do on its own.
 * - The buttons are not tab stops, and are named "Decrease" and "Increase" unless told otherwise.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../src/components/dialog";
import { InputGroupAddon, InputGroupText } from "../../src/components/input-group";
import {
  NumberStepper,
  NumberStepperDecrement,
  NumberStepperIncrement,
  NumberStepperInput,
} from "../../src/components/number-stepper";

type StepperProps = Omit<React.ComponentProps<typeof NumberStepper>, "children">;

function Stepper(props: StepperProps) {
  return (
    <NumberStepper {...props}>
      <NumberStepperDecrement />
      <NumberStepperInput aria-label="Images per job" />
      <NumberStepperIncrement />
    </NumberStepper>
  );
}

const field = () => screen.getByRole("textbox", { name: "Images per job" }) as HTMLInputElement;
const decrease = () => screen.getByRole("button", { name: "Decrease" });
const increase = () => screen.getByRole("button", { name: "Increase" });

describe("NumberStepper: roles and names", () => {
  it("is a group of a named field and two named buttons that control it", () => {
    render(<Stepper defaultValue={25} />);
    expect(screen.getByRole("group")).toBeTruthy();
    expect(field().value).toBe("25");
    expect(decrease().getAttribute("aria-controls")).toBe(field().id);
    expect(increase().getAttribute("aria-controls")).toBe(field().id);
  });

  it("lets a caller rename the buttons, for a translation or a more specific action", () => {
    render(
      <NumberStepper defaultValue={25}>
        <NumberStepperDecrement aria-label="Fewer images per job" />
        <NumberStepperInput aria-label="Images per job" />
        <NumberStepperIncrement aria-label="More images per job" />
      </NumberStepper>,
    );
    expect(screen.getByRole("button", { name: "Fewer images per job" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "More images per job" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Decrease" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Increase" })).toBeNull();
  });

  it("is named by a label that points at the root's id", () => {
    render(
      <>
        <label htmlFor="images">Images per job</label>
        <NumberStepper id="images" defaultValue={25}>
          <NumberStepperDecrement />
          <NumberStepperInput />
          <NumberStepperIncrement />
        </NumberStepper>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Images per job" })).toBeTruthy();
  });

  it("gives every part its data-slot and merges className last", () => {
    const { container } = render(
      <NumberStepper className="w-32" defaultValue={1}>
        <NumberStepperDecrement className="decrement-extra" />
        <NumberStepperInput aria-label="Count" className="input-extra" />
        <NumberStepperIncrement className="increment-extra" />
      </NumberStepper>,
    );
    const slot = (name: string) => container.querySelector(`[data-slot="${name}"]`)!;
    expect(slot("number-stepper").classList.contains("w-32")).toBe(true);
    expect(slot("number-stepper-input").classList.contains("input-extra")).toBe(true);
    expect(slot("number-stepper-decrement").classList.contains("decrement-extra")).toBe(true);
    expect(slot("number-stepper-increment").classList.contains("increment-extra")).toBe(true);
    // The group inside is the InputGroup.
    expect(slot("number-stepper").querySelector('[data-slot="input-group"]')).toBeTruthy();
  });

  it("composes a unit with InputGroupAddon and InputGroupText", () => {
    render(
      <NumberStepper defaultValue={25}>
        <NumberStepperDecrement />
        <NumberStepperInput aria-label="Images per job" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>images</InputGroupText>
        </InputGroupAddon>
        <NumberStepperIncrement />
      </NumberStepper>,
    );
    expect(screen.getByText("images")).toBeTruthy();
  });
});

describe("NumberStepper: Spin Button deviation (decided, not accidental)", () => {
  it("renders a textbox with a roledescription, and no spinbutton role or aria-valuenow", () => {
    render(<Stepper defaultValue={25} min={1} max={500} />);
    const input = field();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(input.getAttribute("role")).toBeNull();
    expect(input.getAttribute("type")).toBe("text");
    expect(input.getAttribute("aria-roledescription")).toBe("Number field");
    expect(input.getAttribute("inputmode")).toBeTruthy();
    // The value an assistive technology reads is the text itself; the range is not announced, so
    // a field whose range matters says it in its label or description.
    expect(input.hasAttribute("aria-valuenow")).toBe(false);
    expect(input.hasAttribute("aria-valuemin")).toBe(false);
    expect(input.hasAttribute("aria-valuemax")).toBe(false);
  });
});

describe("NumberStepper: keyboard", () => {
  it("steps with the arrows, by largeStep with Shift and by smallStep with Alt", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={25} step={5} largeStep={25} smallStep={1} min={0} max={500} />);
    field().focus();
    await user.keyboard("{ArrowUp}");
    expect(field().value).toBe("30");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(field().value).toBe("20");
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(field().value).toBe("45");
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect(field().value).toBe("44");
  });

  it("jumps to min with Home and to max with End", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Stepper defaultValue={25} min={1} max={500} onValueChange={onValueChange} />);
    field().focus();
    await user.keyboard("{End}");
    expect(field().value).toBe("500");
    await user.keyboard("{Home}");
    expect(field().value).toBe("1");
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([500, 1]);
  });

  it("leaves Home and End to the caret when there is no bound to jump to", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={25} />);
    field().focus();
    await user.keyboard("{End}{Home}");
    expect(field().value).toBe("25");
  });

  it("stops the arrows at the bounds", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={499} min={1} max={500} />);
    field().focus();
    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(field().value).toBe("500");
    await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{/Shift}");
    expect(field().value).toBe("460");
    await user.keyboard("{Home}{ArrowDown}");
    expect(field().value).toBe("1");
  });

  it("commits a step the moment it happens", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(<Stepper defaultValue={25} onValueCommitted={onValueCommitted} />);
    field().focus();
    await user.keyboard("{ArrowUp}");
    expect(onValueCommitted).toHaveBeenCalledTimes(1);
    expect(onValueCommitted.mock.calls[0]![0]).toBe(26);
  });

  it("does not step on the wheel", () => {
    render(<Stepper defaultValue={25} />);
    field().focus();
    fireEvent.wheel(field(), { deltaY: -100 });
    expect(field().value).toBe("25");
  });
});

describe("NumberStepper: typing", () => {
  it("commits a typed value on Enter, and keeps focus in the field", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommitted = vi.fn();
    render(
      <Stepper
        defaultValue={25}
        min={1}
        max={500}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
      />,
    );
    await user.clear(field());
    await user.type(field(), "120");
    expect(onValueChange).toHaveBeenLastCalledWith(120, expect.anything());
    expect(onValueCommitted).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(onValueCommitted).toHaveBeenCalledTimes(1);
    expect(onValueCommitted.mock.calls[0]![0]).toBe(120);
    expect(document.activeElement).toBe(field());
    expect(field().value).toBe("120");
  });

  it("commits a typed value on blur", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(<Stepper defaultValue={25} onValueCommitted={onValueCommitted} />);
    await user.clear(field());
    await user.type(field(), "42");
    await user.tab();
    expect(onValueCommitted).toHaveBeenCalledTimes(1);
    expect(onValueCommitted.mock.calls[0]![0]).toBe(42);
  });

  it("clamps a value typed outside min and max, in the value and then in the text on commit", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(<Stepper defaultValue={25} min={1} max={500} onValueCommitted={onValueCommitted} />);
    await user.clear(field());
    await user.type(field(), "9999{Enter}");
    expect(field().value).toBe("500");
    expect(onValueCommitted.mock.calls[0]![0]).toBe(500);
  });

  it("keeps a value outside the range when allowOutOfRange is set", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(
      <Stepper
        defaultValue={25}
        min={1}
        max={500}
        allowOutOfRange
        onValueCommitted={onValueCommitted}
      />,
    );
    await user.clear(field());
    await user.type(field(), "900{Enter}");
    expect(field().value).toBe("900");
    expect(onValueCommitted.mock.calls[0]![0]).toBe(900);
  });

  it("treats an empty field as null, on change and on commit", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommitted = vi.fn();
    render(
      <Stepper
        defaultValue={25}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
      />,
    );
    await user.clear(field());
    expect(onValueChange).toHaveBeenLastCalledWith(null, expect.anything());
    await user.keyboard("{Enter}");
    expect(onValueCommitted.mock.calls.at(-1)![0]).toBeNull();
    expect(field().value).toBe("");
  });

  it("starts empty with no value, and the first step seeds it", async () => {
    const user = userEvent.setup();
    render(<Stepper min={1} max={500} />);
    expect(field().value).toBe("");
    field().focus();
    await user.keyboard("{ArrowUp}");
    expect(field().value).toBe("1");
  });

  it("does not commit Enter when the field is read only", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(<Stepper defaultValue={25} readOnly onValueCommitted={onValueCommitted} />);
    field().focus();
    await user.keyboard("{Enter}");
    expect(onValueCommitted).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
  });

  it("runs the caller's onKeyDown first, and does not commit Enter it prevented", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(
      <NumberStepper defaultValue={25} onValueCommitted={onValueCommitted}>
        <NumberStepperInput
          aria-label="Images per job"
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
      </NumberStepper>,
    );
    await user.clear(field());
    await user.type(field(), "7{Enter}");
    expect(onValueCommitted).not.toHaveBeenCalled();
  });
});

describe("NumberStepper: Escape (decided, not accidental)", () => {
  it("leaves a draft as it is, and does not claim the key", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Stepper defaultValue={25} onValueChange={onValueChange} />);
    await user.clear(field());
    await user.type(field(), "77");
    onValueChange.mockClear();
    const notPrevented = fireEvent.keyDown(field(), { key: "Escape" });
    // No revert: the value was already reported as it was typed, so there is no held-back draft.
    expect(field().value).toBe("77");
    expect(onValueChange).not.toHaveBeenCalled();
    // Not claimed: a surrounding Dialog or Popover still closes on it.
    expect(notPrevented).toBe(true);
  });

  it("closes a Dialog around the field, which is why the key is left alone", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Job size</DialogTitle>
          <DialogDescription>How many images per job.</DialogDescription>
          <Stepper defaultValue={25} />
        </DialogContent>
      </Dialog>,
    );
    await user.clear(field());
    await user.type(field(), "77");
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("NumberStepper: buttons", () => {
  it("steps once per click, and reports the commit", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onValueCommitted = vi.fn();
    render(
      <Stepper
        defaultValue={25}
        step={5}
        onValueChange={onValueChange}
        onValueCommitted={onValueCommitted}
      />,
    );
    await user.click(increase());
    expect(field().value).toBe("30");
    await user.click(decrease());
    await user.click(decrease());
    expect(field().value).toBe("20");
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([30, 25, 20]);
    expect(onValueCommitted.mock.calls.map(([value]) => value)).toEqual([30, 25, 20]);
  });

  it("are not tab stops: Tab goes from the field to whatever comes next", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Stepper defaultValue={25} />
        <button type="button">After</button>
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Before" }));
    await user.tab();
    expect(document.activeElement).toBe(field());
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "After" }));
    expect(decrease().getAttribute("tabindex")).toBe("-1");
    expect(increase().getAttribute("tabindex")).toBe("-1");
  });

  it("disable at a bound, and stop stepping there", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={2} min={1} max={3} />);
    await user.click(increase());
    expect(field().value).toBe("3");
    expect(increase().getAttribute("aria-disabled")).toBe("true");
    expect(increase().hasAttribute("data-disabled")).toBe(true);
    expect(decrease().getAttribute("aria-disabled")).toBe("false");
    await user.click(increase());
    expect(field().value).toBe("3");
    await user.click(decrease());
    await user.click(decrease());
    expect(field().value).toBe("1");
    expect(decrease().getAttribute("aria-disabled")).toBe("true");
    expect(increase().getAttribute("aria-disabled")).toBe("false");
  });

  it("commit a draft typed before the click, then step from it", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={25} />);
    await user.clear(field());
    await user.type(field(), "40");
    await user.click(increase());
    expect(field().value).toBe("41");
  });
});

describe("NumberStepper: state", () => {
  it("works uncontrolled from defaultValue", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={10} />);
    await user.click(increase());
    expect(field().value).toBe("11");
  });

  it("works controlled: the value follows the parent, and a veto holds", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = React.useState<number | null>(10);
      return (
        <>
          <Stepper value={value} onValueChange={setValue} max={12} />
          <output data-testid="value">{String(value)}</output>
          <button type="button" onClick={() => setValue(5)}>
            Reset to 5
          </button>
        </>
      );
    }
    render(<Controlled />);
    await user.click(increase());
    expect(screen.getByTestId("value").textContent).toBe("11");
    await user.click(screen.getByRole("button", { name: "Reset to 5" }));
    expect(field().value).toBe("5");
    await user.clear(field());
    expect(screen.getByTestId("value").textContent).toBe("null");
  });

  it("does not change a controlled value the parent does not update", async () => {
    const user = userEvent.setup();
    render(<Stepper value={10} onValueChange={() => undefined} />);
    await user.click(increase());
    expect(field().value).toBe("10");
  });

  it("disables the field and both buttons", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Stepper defaultValue={25} disabled onValueChange={onValueChange} />);
    expect(field().disabled).toBe(true);
    expect(decrease().getAttribute("aria-disabled")).toBe("true");
    expect(increase().getAttribute("aria-disabled")).toBe("true");
    await user.click(increase());
    await user.click(decrease());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field().value).toBe("25");
  });

  it("keeps a read-only field focusable, and its value fixed", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Stepper defaultValue={25} readOnly onValueChange={onValueChange} />);
    await user.tab();
    expect(document.activeElement).toBe(field());
    expect(field().readOnly).toBe(true);
    await user.keyboard("{ArrowUp}{Shift>}{ArrowUp}{/Shift}{End}");
    await user.click(increase());
    await user.click(decrease());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(field().value).toBe("25");
  });

  it("marks both buttons aria-disabled when read only, so they are not offered as live", () => {
    render(<Stepper defaultValue={25} readOnly />);
    expect(decrease().getAttribute("aria-disabled")).toBe("true");
    expect(increase().getAttribute("aria-disabled")).toBe("true");
  });

  it("hands the caller's ref the root once, and not again on a re-render", async () => {
    const user = userEvent.setup();
    const calls: (HTMLElement | null)[] = [];
    const onRef = (node: HTMLElement | null) => void calls.push(node);
    function App() {
      const [count, setCount] = React.useState(0);
      return (
        <>
          <button type="button" onClick={() => setCount(count + 1)}>
            Render again
          </button>
          <Stepper defaultValue={25} ref={onRef} />
        </>
      );
    }
    render(<App />);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.getAttribute("data-slot")).toBe("number-stepper");
    await user.click(screen.getByRole("button", { name: "Render again" }));
    expect(calls).toHaveLength(1);
  });

  it("reports an invalid field through the aria-invalid the call site sets", () => {
    render(
      <NumberStepper defaultValue={25}>
        <NumberStepperInput
          aria-label="Images per job"
          aria-invalid="true"
          aria-describedby="why"
        />
      </NumberStepper>,
    );
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(field().getAttribute("aria-describedby")).toBe("why");
  });

  it("marks only the input invalid, never the minus and plus buttons", () => {
    render(
      <NumberStepper defaultValue={48} min={1} max={64}>
        <NumberStepperDecrement />
        <NumberStepperInput aria-label="Images per job" aria-invalid="true" />
        <NumberStepperIncrement />
      </NumberStepper>,
    );
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("button", { name: "Decrease" }).hasAttribute("aria-invalid")).toBe(
      false,
    );
    expect(screen.getByRole("button", { name: "Increase" }).hasAttribute("aria-invalid")).toBe(
      false,
    );
  });
});

describe("NumberStepper: numbers", () => {
  it("steps by 'any' as 1, and keeps decimals", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={1.25} step="any" />);
    field().focus();
    await user.keyboard("{ArrowUp}");
    expect(field().value).toBe("2.25");
  });

  it("snaps a step to the step grid with snapOnStep", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={23} step={5} min={0} snapOnStep />);
    field().focus();
    await user.keyboard("{ArrowUp}");
    expect(field().value).toBe("25");
  });

  it("parses a decimal comma under a locale that uses one", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(
      <Stepper locale="de-DE" defaultValue={1.5} step={0.5} onValueCommitted={onValueCommitted} />,
    );
    expect(field().value).toBe("1,5");
    await user.clear(field());
    await user.type(field(), "2,75{Enter}");
    expect(onValueCommitted.mock.calls[0]![0]).toBe(2.75);
    expect(field().value).toBe("2,75");
  });

  it("shows a fraction as a percentage", async () => {
    const user = userEvent.setup();
    const onValueCommitted = vi.fn();
    render(
      <Stepper
        defaultValue={0.8}
        step={0.05}
        min={0}
        max={1}
        format={{ style: "percent" }}
        onValueCommitted={onValueCommitted}
      />,
    );
    expect(field().value).toBe("80%");
    await user.click(increase());
    expect(field().value).toBe("85%");
    await user.clear(field());
    await user.type(field(), "50{Enter}");
    expect(onValueCommitted.mock.calls.at(-1)![0]).toBe(0.5);
    expect(field().value).toBe("50%");
  });

  it("holds a very large number without rounding it to something else", () => {
    render(<Stepper defaultValue={9007199254740991} />);
    expect(field().value).toBe("9,007,199,254,740,991");
  });
});

describe("NumberStepper: in a form", () => {
  it("posts the value under its name, as a number", async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        <Stepper name="images" defaultValue={25} />
      </form>,
    );
    const post = () => new FormData(screen.getByTestId("form") as HTMLFormElement).get("images");
    expect(post()).toBe("25");
    await user.click(increase());
    expect(post()).toBe("26");
    await user.clear(field());
    expect(post()).toBe("");
  });

  it("submits on Enter with what the field shows", async () => {
    const user = userEvent.setup();
    const submitted: unknown[] = [];
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submitted.push(new FormData(event.currentTarget).get("images"));
        }}
      >
        <Stepper name="images" defaultValue={25} max={100} />
        <button type="submit">Save</button>
      </form>,
    );
    await user.clear(field());
    await user.type(field(), "500{Enter}");
    expect(submitted).toEqual(["100"]);
    expect(field().value).toBe("100");
  });

  it("does not submit the form from a button press", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Stepper defaultValue={25} />
      </form>,
    );
    await user.click(increase());
    await user.click(decrease());
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("puts an uncontrolled value back to defaultValue on a form reset", async () => {
    const user = userEvent.setup();
    render(
      <form>
        <Stepper name="images" defaultValue={25} />
        <button type="reset">Reset</button>
      </form>,
    );
    await user.click(increase());
    await user.click(increase());
    expect(field().value).toBe("27");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(field().value).toBe("25");
    // An emptied field resets too.
    await user.clear(field());
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(field().value).toBe("25");
  });

  it("keeps an uncontrolled value when onValueChange cancels the change", async () => {
    const user = userEvent.setup();
    render(<Stepper defaultValue={25} onValueChange={(_, details) => details.cancel()} />);
    await user.click(increase());
    expect(field().value).toBe("25");
  });

  it("applies a form reset to a controlled value through the parent", async () => {
    const user = userEvent.setup();
    function Resettable() {
      const [value, setValue] = React.useState<number | null>(25);
      return (
        <form onReset={() => setValue(25)}>
          <Stepper name="images" value={value} onValueChange={setValue} />
          <button type="reset">Reset</button>
        </form>
      );
    }
    render(<Resettable />);
    await user.click(increase());
    expect(field().value).toBe("26");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(field().value).toBe("25");
  });
});
