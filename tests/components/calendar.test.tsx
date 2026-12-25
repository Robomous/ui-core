/**
 * Calendar, held to the WAI-ARIA date picker pattern's grid: roles and names, the one tab stop,
 * every key the pattern defines, what a reader can and cannot choose, and the two modes in both
 * controlled and uncontrolled use. `today` is always fixed, so no test depends on the date it runs.
 * Words come from `Intl` for the locale, and the default one here is English.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import { Calendar, type CalendarRange } from "../../src/components/calendar";

const TODAY = "2026-12-16"; // a Wednesday

/** A day's button, found by the start of its accessible name: "Wednesday, December 16, 2026". */
const dayButton = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}`) });
const caption = () => screen.getByRole("grid").getAttribute("aria-labelledby");
const selectedCells = () =>
  screen.getAllByRole("gridcell").filter((cell) => cell.getAttribute("aria-selected") === "true");
const tabStops = () =>
  screen.getAllByRole("button").filter((button) => button.getAttribute("tabindex") === "0");

describe("Calendar: roles and names", () => {
  it("is a grid named by its month, of day buttons named by their full date", () => {
    render(<Calendar today={TODAY} weekStartsOn={0} />);
    const grid = screen.getByRole("grid");
    expect(document.getElementById(caption()!)?.textContent).toBe("December 2026");
    expect(
      within(grid)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["S", "M", "T", "W", "T", "F", "S"]);
    expect(within(grid).getAllByRole("button")).toHaveLength(31);
    expect(dayButton("Wednesday, December 16, 2026")).toBeTruthy();
    expect(dayButton("Tuesday, December 1, 2026")).toBeTruthy();
  });

  it("gives the weekdays their full name for a reader who hears the abbreviation", () => {
    render(<Calendar today={TODAY} weekStartsOn={0} />);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.getAttribute("abbr"))).toEqual([
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ]);
  });

  it("announces the month when it changes, and names its two buttons", () => {
    render(<Calendar today={TODAY} />);
    expect(document.getElementById(caption()!)?.getAttribute("aria-live")).toBe("polite");
    expect(screen.getByRole("button", { name: "Previous month" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next month" })).toBeTruthy();
  });

  it("takes the words of its buttons and of a range's ends from props", () => {
    render(
      <Calendar
        mode="range"
        today={TODAY}
        defaultValue={{ from: "2026-12-10", to: "2026-12-12" }}
        previousMonthLabel="Mes anterior"
        nextMonthLabel="Mes siguiente"
        rangeStartLabel="inicio"
        rangeEndLabel="fin"
      />,
    );
    expect(screen.getByRole("button", { name: "Mes anterior" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mes siguiente" })).toBeTruthy();
    expect(dayButton("Thursday, December 10, 2026, inicio")).toBeTruthy();
    expect(dayButton("Saturday, December 12, 2026, fin")).toBeTruthy();
  });

  it("marks today for a screen reader", () => {
    render(<Calendar today={TODAY} />);
    expect(dayButton("Wednesday, December 16, 2026").getAttribute("aria-current")).toBe("date");
    expect(dayButton("Thursday, December 17, 2026").hasAttribute("aria-current")).toBe(false);
  });

  it("writes the month, the weekdays and the days in the locale, and starts its week there", () => {
    render(<Calendar today={TODAY} locale="es-MX" weekStartsOn={1} />);
    expect(document.getElementById(caption()!)?.textContent).toBe("diciembre de 2026");
    expect(screen.getAllByRole("columnheader")[0]!.getAttribute("abbr")).toBe("lunes");
    expect(dayButton("miércoles, 16 de diciembre de 2026")).toBeTruthy();
  });

  it("starts its week on the first weekday asked for", () => {
    render(<Calendar today={TODAY} weekStartsOn={1} />);
    const headers = screen.getAllByRole("columnheader").map((cell) => cell.getAttribute("abbr"));
    expect(headers[0]).toBe("Monday");
    expect(headers[6]).toBe("Sunday");
  });

  it("writes the weekdays abbreviated when asked, and keeps their full name", () => {
    render(<Calendar today={TODAY} weekStartsOn={0} weekdayFormat="short" />);
    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((cell) => cell.textContent)).toEqual([
      "Sun",
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
    ]);
    expect(headers[0]!.getAttribute("abbr")).toBe("Sunday");
  });

  it("adds what a marked day carries to its name, every label of it", () => {
    render(
      <Calendar
        today={TODAY}
        markers={[
          { date: "2026-12-24", label: "Christmas Eve" },
          { date: "2026-12-31", label: "Invoice due" },
          { date: "2026-12-31", label: "New Year's Eve" },
          { date: "not a date", label: "Ignored" },
        ]}
      />,
    );
    expect(dayButton("Thursday, December 24, 2026, Christmas Eve")).toBeTruthy();
    expect(dayButton("Thursday, December 31, 2026, Invoice due, New Year's Eve")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Friday, December 25, 2026" })).toBeTruthy();
    // The dot is drawn for a marked day only.
    expect(dayButton("Thursday, December 24, 2026").hasAttribute("data-marked")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Friday, December 25, 2026" }).hasAttribute("data-marked"),
    ).toBe(false);
  });

  it("names a marked end of a range as an end first, then by what it carries", () => {
    render(
      <Calendar
        mode="range"
        today={TODAY}
        defaultValue={{ from: "2026-12-21", to: "2026-12-24" }}
        markers={[{ date: "2026-12-24", label: "Christmas Eve" }]}
      />,
    );
    expect(dayButton("Thursday, December 24, 2026, End of range, Christmas Eve")).toBeTruthy();
  });

  it("gives every part a data-slot, and merges className last", () => {
    const { container } = render(<Calendar today={TODAY} className="custom" />);
    const root = container.querySelector('[data-slot="calendar"]');
    expect(root?.classList.contains("custom")).toBe(true);
    for (const slot of [
      "calendar-header",
      "calendar-previous",
      "calendar-next",
      "calendar-caption",
      "calendar-grid",
      "calendar-weekday",
      "calendar-cell",
      "calendar-day",
    ]) {
      expect(container.querySelector(`[data-slot="${slot}"]`), slot).toBeTruthy();
    }
  });
});

describe("Calendar: the one tab stop", () => {
  it("is today when nothing is chosen", () => {
    render(<Calendar today={TODAY} />);
    expect(tabStops().map((button) => button.getAttribute("aria-label"))).toEqual([
      "Wednesday, December 16, 2026",
    ]);
  });

  it("is the chosen day when there is one in the month", () => {
    render(<Calendar today={TODAY} defaultValue="2026-12-03" />);
    expect(tabStops()).toEqual([dayButton("Thursday, December 3, 2026")]);
  });

  it("is the first of the month when neither today nor a chosen day is in it", () => {
    render(<Calendar today={TODAY} defaultMonth="2027-03" />);
    expect(tabStops()).toEqual([dayButton("Monday, March 1, 2027")]);
  });

  it("reaches the grid with one Tab, and leaves it with the next", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">before</button>
        <Calendar today={TODAY} />
        <button type="button">after</button>
      </>,
    );
    await user.tab();
    await user.tab(); // the previous-month button
    await user.tab(); // the next-month button
    await user.tab();
    expect(document.activeElement).toBe(dayButton("Wednesday, December 16, 2026"));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "after" }));
  });
});

describe("Calendar: moving between months", () => {
  it("shows the month after and the month before", async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(document.getElementById(caption()!)?.textContent).toBe("January 2027");
    expect(screen.getAllByRole("button", { name: /2027$/ })).toHaveLength(31);
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(document.getElementById(caption()!)?.textContent).toBe("November 2026");
  });

  it("keeps the day of the month under the Tab key when it changes month", async () => {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} />);
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(tabStops().map((button) => button.getAttribute("aria-label"))).toEqual([
      "Saturday, January 16, 2027",
    ]);
  });

  it("calls onMonthChange with the month, uncontrolled", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(<Calendar today={TODAY} onMonthChange={onMonthChange} />);
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(onMonthChange).toHaveBeenCalledWith("2027-01");
  });

  it("follows its month prop, and moves only when the owner moves it", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    const { rerender } = render(
      <Calendar today={TODAY} month="2026-12" onMonthChange={onMonthChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(onMonthChange).toHaveBeenCalledWith("2027-01");
    expect(document.getElementById(caption()!)?.textContent).toBe("December 2026");
    rerender(<Calendar today={TODAY} month="2027-01" onMonthChange={onMonthChange} />);
    expect(document.getElementById(caption()!)?.textContent).toBe("January 2027");
  });

  it("opens on defaultMonth, else on the month of the chosen day", () => {
    const { unmount } = render(<Calendar today={TODAY} defaultMonth="2027-05" />);
    expect(document.getElementById(caption()!)?.textContent).toBe("May 2027");
    unmount();
    render(<Calendar today={TODAY} defaultValue="2026-09-09" />);
    expect(document.getElementById(caption()!)?.textContent).toBe("September 2026");
  });

  it("stops at min and max: the button is disabled, still focused, and does nothing", async () => {
    const user = userEvent.setup();
    const onMonthChange = vi.fn();
    render(
      <Calendar today={TODAY} min="2026-12-05" max="2027-01-20" onMonthChange={onMonthChange} />,
    );
    const previous = screen.getByRole("button", { name: "Previous month" });
    expect(previous.getAttribute("aria-disabled")).toBe("true");
    previous.focus();
    await user.keyboard("{Enter}");
    expect(onMonthChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(previous);

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(onMonthChange).toHaveBeenCalledWith("2027-01");
    expect(screen.getByRole("button", { name: "Next month" }).getAttribute("aria-disabled")).toBe(
      "true",
    );
  });
});

describe("Calendar: the keys of the pattern", () => {
  async function focusDay(
    name: string,
    props: Partial<React.ComponentProps<typeof Calendar>> = {},
  ) {
    const user = userEvent.setup();
    render(<Calendar today={TODAY} weekStartsOn={0} {...(props as object)} />);
    dayButton(name).focus();
    return user;
  }

  it("moves a day with the left and right arrows, a week with up and down", async () => {
    const user = await focusDay("Wednesday, December 16, 2026");
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(dayButton("Thursday, December 17, 2026"));
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(document.activeElement).toBe(dayButton("Tuesday, December 15, 2026"));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(dayButton("Tuesday, December 22, 2026"));
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(dayButton("Tuesday, December 8, 2026"));
  });

  it("goes to the start and the end of the week with Home and End", async () => {
    const user = await focusDay("Wednesday, December 16, 2026");
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(dayButton("Sunday, December 13, 2026"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(dayButton("Saturday, December 19, 2026"));
  });

  it("starts the week where weekStartsOn says", async () => {
    const user = await focusDay("Wednesday, December 16, 2026", { weekStartsOn: 1 });
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(dayButton("Monday, December 14, 2026"));
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(dayButton("Sunday, December 20, 2026"));
  });

  it("crosses into the next month, and back, with the arrows", async () => {
    const user = await focusDay("Thursday, December 31, 2026");
    await user.keyboard("{ArrowRight}");
    expect(document.getElementById(caption()!)?.textContent).toBe("January 2027");
    expect(document.activeElement).toBe(dayButton("Friday, January 1, 2027"));
    await user.keyboard("{ArrowLeft}");
    expect(document.getElementById(caption()!)?.textContent).toBe("December 2026");
    expect(document.activeElement).toBe(dayButton("Thursday, December 31, 2026"));
  });

  it("moves a month with Page Up and Page Down, a year with Shift", async () => {
    const user = await focusDay("Wednesday, December 16, 2026");
    await user.keyboard("{PageDown}");
    expect(document.getElementById(caption()!)?.textContent).toBe("January 2027");
    expect(document.activeElement).toBe(dayButton("Saturday, January 16, 2027"));
    await user.keyboard("{PageUp}{PageUp}");
    expect(document.activeElement).toBe(dayButton("Monday, November 16, 2026"));
    await user.keyboard("{Shift>}{PageDown}{/Shift}");
    expect(document.getElementById(caption()!)?.textContent).toBe("November 2027");
    expect(document.activeElement).toBe(dayButton("Tuesday, November 16, 2027"));
  });

  it("lands on the last day of a shorter month", async () => {
    const user = await focusDay("Thursday, December 31, 2026");
    await user.keyboard("{PageDown}{PageDown}");
    expect(document.activeElement).toBe(dayButton("Sunday, February 28, 2027"));
  });

  it("stops at min and max instead of leaving the days that can be reached", async () => {
    const user = await focusDay("Wednesday, December 16, 2026", {
      min: "2026-12-10",
      max: "2026-12-20",
    });
    await user.keyboard("{PageDown}");
    expect(document.activeElement).toBe(dayButton("Sunday, December 20, 2026"));
    await user.keyboard("{PageUp}");
    expect(document.activeElement).toBe(dayButton("Thursday, December 10, 2026"));
  });

  it("leaves the keys with a modifier to the browser", async () => {
    const user = await focusDay("Wednesday, December 16, 2026");
    await user.keyboard("{Control>}{ArrowRight}{/Control}");
    expect(document.activeElement).toBe(dayButton("Wednesday, December 16, 2026"));
  });

  it("chooses the focused day with Enter or Space", async () => {
    const onValueChange = vi.fn();
    const user = await focusDay("Wednesday, December 16, 2026", { onValueChange });
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-17");
    await user.keyboard("{ArrowRight} ");
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-18");
  });

  it("keeps a single tab stop wherever focus has gone", async () => {
    const user = await focusDay("Wednesday, December 16, 2026");
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(tabStops()).toEqual([dayButton("Thursday, December 24, 2026")]);
  });
});

describe("Calendar: choosing one day", () => {
  it("chooses a day on click, uncontrolled, and reports it as an ISO date", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar today={TODAY} onValueChange={onValueChange} />);
    expect(selectedCells()).toHaveLength(0);
    await user.click(dayButton("Thursday, December 3, 2026"));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-03");
    expect(selectedCells()).toHaveLength(1);
    expect(within(selectedCells()[0]!).getByRole("button").getAttribute("aria-label")).toBe(
      "Thursday, December 3, 2026",
    );
    await user.click(dayButton("Friday, December 4, 2026"));
    expect(selectedCells()).toHaveLength(1);
    expect(onValueChange).toHaveBeenLastCalledWith("2026-12-04");
  });

  it("starts with defaultValue chosen", () => {
    render(<Calendar today={TODAY} defaultValue="2026-12-03" />);
    expect(selectedCells()).toHaveLength(1);
  });

  it("shows the value it is given, and changes only when its owner does", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Calendar today={TODAY} value="2026-12-03" onValueChange={onValueChange} />,
    );
    await user.click(dayButton("Friday, December 4, 2026"));
    expect(onValueChange).toHaveBeenCalledWith("2026-12-04");
    expect(within(selectedCells()[0]!).getByRole("button").getAttribute("aria-label")).toBe(
      "Thursday, December 3, 2026",
    );
    rerender(<Calendar today={TODAY} value="2026-12-04" onValueChange={onValueChange} />);
    expect(within(selectedCells()[0]!).getByRole("button").getAttribute("aria-label")).toBe(
      "Friday, December 4, 2026",
    );
  });

  it("ignores a value that is not a real day", () => {
    render(<Calendar today={TODAY} value="2026-02-30" />);
    expect(selectedCells()).toHaveLength(0);
  });

  it("works as a controlled field a state owns", async () => {
    const user = userEvent.setup();
    function Owned() {
      const [value, setValue] = React.useState<string>();
      return (
        <>
          <Calendar today={TODAY} value={value} onValueChange={setValue} />
          <output>{value ?? "none"}</output>
        </>
      );
    }
    render(<Owned />);
    expect(screen.getByRole("status").textContent).toBe("none");
    await user.click(dayButton("Monday, December 21, 2026"));
    expect(screen.getByRole("status").textContent).toBe("2026-12-21");
  });
});

describe("Calendar: days that cannot be chosen", () => {
  it("shows days outside min and max, and the ones isDateDisabled rules out, as disabled", () => {
    render(
      <Calendar
        today={TODAY}
        min="2026-12-05"
        max="2026-12-25"
        isDateDisabled={(day) => day === "2026-12-10"}
      />,
    );
    const disabled = screen
      .getAllByRole("button", { name: /2026$/ })
      .filter((button) => button.getAttribute("aria-disabled") === "true")
      .map((button) => button.getAttribute("aria-label"));
    expect(disabled).toContain("Friday, December 4, 2026");
    expect(disabled).toContain("Thursday, December 10, 2026");
    expect(disabled).toContain("Saturday, December 26, 2026");
    expect(disabled).not.toContain("Wednesday, December 16, 2026");
  });

  it("does not choose a disabled day by click or by key, and keeps it reachable by arrows", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        today={TODAY}
        isDateDisabled={(day) => day === "2026-12-17"}
        onValueChange={onValueChange}
      />,
    );
    await user.click(dayButton("Thursday, December 17, 2026"));
    dayButton("Wednesday, December 16, 2026").focus();
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(dayButton("Thursday, December 17, 2026"));
    await user.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does not take min and max as a reason to hide a month's days", () => {
    render(<Calendar today={TODAY} min="2026-12-20" />);
    expect(screen.getAllByRole("button", { name: /2026$/ })).toHaveLength(31);
  });
});

describe("Calendar: choosing a range", () => {
  const range = (props: Partial<React.ComponentProps<typeof Calendar>> = {}) => (
    <Calendar mode="range" today={TODAY} {...(props as object)} />
  );

  it("takes a first day, then a last, then starts again", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(range({ onValueChange } as never));
    await user.click(dayButton("Tuesday, December 8, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-08" });
    expect(selectedCells()).toHaveLength(1);

    await user.click(dayButton("Saturday, December 12, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-08", to: "2026-12-12" });
    expect(selectedCells()).toHaveLength(5);

    await user.click(dayButton("Monday, December 21, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-21" });
    expect(selectedCells()).toHaveLength(1);
  });

  it("swaps the ends when the second day comes before the first", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(range({ onValueChange } as never));
    await user.click(dayButton("Saturday, December 12, 2026"));
    await user.click(dayButton("Tuesday, December 8, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-08", to: "2026-12-12" });
  });

  it("makes a one-day range of the same day twice", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(range({ onValueChange } as never));
    await user.click(dayButton("Tuesday, December 8, 2026"));
    await user.click(dayButton("Tuesday, December 8, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-08", to: "2026-12-08" });
  });

  it("selects every day of the range, and names its two ends", () => {
    render(range({ defaultValue: { from: "2026-12-08", to: "2026-12-11" } } as never));
    expect(selectedCells().map((cell) => cell.textContent)).toEqual(["8", "9", "10", "11"]);
    expect(dayButton("Tuesday, December 8, 2026, Start of range")).toBeTruthy();
    expect(dayButton("Friday, December 11, 2026, End of range")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Wednesday, December 9, 2026" })).toBeTruthy();
  });

  it("shows a range across two months, and takes both ends from the keyboard", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(range({ onValueChange } as never));
    dayButton("Wednesday, December 30, 2026").focus();
    await user.keyboard("{Enter}{PageDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-30", to: "2027-01-30" });
    expect(selectedCells().map((cell) => cell.textContent)).toEqual(
      Array.from({ length: 30 }, (_, index) => String(index + 1)),
    );
  });

  it("is controlled by its value, as FilterBar keeps it", async () => {
    const user = userEvent.setup();
    function Owned() {
      const [value, setValue] = React.useState<CalendarRange>({ from: "2026-12-08" });
      return (
        <>
          <Calendar mode="range" today={TODAY} value={value} onValueChange={setValue} />
          <output>{`${value.from ?? ""}..${value.to ?? ""}`}</output>
        </>
      );
    }
    render(<Owned />);
    expect(screen.getByRole("status").textContent).toBe("2026-12-08..");
    await user.click(dayButton("Friday, December 11, 2026"));
    expect(screen.getByRole("status").textContent).toBe("2026-12-08..2026-12-11");
  });

  it("rounds its band at the two ends and at the edge of every week it crosses", () => {
    // 9 to 16 December 2026, weeks from Sunday: Wed 9..Sat 12, then Sun 13..Wed 16.
    render(
      range({ defaultValue: { from: "2026-12-09", to: "2026-12-16" }, weekStartsOn: 0 } as never),
    );
    const cell = (name: string) => dayButton(name).parentElement!;
    const ends = (name: string) => [
      cell(name).hasAttribute("data-band-start"),
      cell(name).hasAttribute("data-band-end"),
    ];
    expect(ends("Wednesday, December 9, 2026")).toEqual([true, false]);
    expect(ends("Thursday, December 10, 2026")).toEqual([false, false]);
    expect(ends("Saturday, December 12, 2026")).toEqual([false, true]);
    expect(ends("Sunday, December 13, 2026")).toEqual([true, false]);
    expect(ends("Wednesday, December 16, 2026")).toEqual([false, true]);
    expect(cell("Thursday, December 17, 2026").hasAttribute("data-band-start")).toBe(false);
  });

  it("previews back from the chosen end, the end included, while the pointer is before it", async () => {
    const user = userEvent.setup();
    render(range({ defaultValue: { from: "2026-12-11" } } as never));
    await user.hover(dayButton("Tuesday, December 8, 2026"));
    const previewed = screen
      .getAllByRole("gridcell")
      .filter((gridcell) => gridcell.hasAttribute("data-range-preview"))
      .map((gridcell) => gridcell.textContent);
    expect(previewed).toEqual(["8", "9", "10", "11"]);
    expect(
      dayButton("Tuesday, December 8, 2026").parentElement!.hasAttribute("data-band-start"),
    ).toBe(true);
    expect(
      dayButton("Friday, December 11, 2026").parentElement!.hasAttribute("data-band-end"),
    ).toBe(true);
    await user.unhover(dayButton("Tuesday, December 8, 2026"));
  });

  it("completes a range that has only its last end", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(range({ defaultValue: { to: "2026-12-11" }, onValueChange } as never));
    await user.click(dayButton("Tuesday, December 8, 2026"));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-12-08", to: "2026-12-11" });
  });
});
