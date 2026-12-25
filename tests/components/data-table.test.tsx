/**
 * DataTable: sorting, filtering, column visibility, row selection and pagination, each held by the
 * table or by its caller. Asserted by role, name and `aria-*` — what a screen reader would lose —
 * never by class string.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";

import {
  DataTable,
  DataTableColumnHeader,
  DataTableContent,
  DataTableFilter,
  DataTableFrame,
  DataTableFrameHeader,
  DataTableFrameTitle,
  DataTablePagination,
  DataTableSelectionCount,
  DataTableToolbar,
  DataTableViewOptions,
  createDataTableColumnHelper,
  useDataTable,
  type DataTablePaginationState,
  type DataTableRowSelectionState,
  type DataTableSortingState,
} from "../../src/index";

type Payment = { id: string; email: string; status: string; amount: number };

const STATUSES = ["pending", "processing", "success", "failed"];
/** 25 payments: emails `user01@…` to `user25@…`, amounts falling as the number rises. */
const PAYMENTS: Payment[] = Array.from({ length: 25 }, (_, index) => {
  const n = String(index + 1).padStart(2, "0");
  return {
    id: `p${n}`,
    email: `user${n}@example.com`,
    status: STATUSES[index % 4]!,
    amount: 1000 - index * 10,
  };
});
const FEW = PAYMENTS.slice(0, 4);

const helper = createDataTableColumnHelper<Payment>();
const COLUMNS = helper.columns([
  helper.accessor("email", { header: "Email" }),
  helper.accessor("status", { header: "Status", enableSorting: false }),
  helper.accessor("amount", {
    header: ({ column }) => <DataTableColumnHeader column={column} title="Amount" />,
    meta: { align: "end", label: "Amount" },
  }),
]);

function Harness({
  data = PAYMENTS,
  filterColumn,
  children,
  ...props
}: Partial<React.ComponentProps<typeof DataTable<Payment>>> & { filterColumn?: string }) {
  return (
    <DataTable columns={COLUMNS} data={data} getRowId={(row) => row.id} {...props}>
      <DataTableToolbar>
        <DataTableFilter column={filterColumn} />
        <DataTableViewOptions />
      </DataTableToolbar>
      <DataTableContent aria-label="Payments">
        <DataTablePagination />
      </DataTableContent>
      {children}
    </DataTable>
  );
}

/** The text of the first data cell of each body row, in order. */
function emails(): string[] {
  const table = screen.getByRole("table", { name: "Payments" });
  const body = within(table).getAllByRole("rowgroup")[1]!;
  return within(body)
    .getAllByRole("row")
    .map((row) => within(row).queryAllByRole("cell")[0]?.textContent ?? "");
}

function header(name: string) {
  return screen.getByRole("columnheader", { name: new RegExp(name) });
}

async function sortBy(user: ReturnType<typeof userEvent.setup>, title: string, item: string) {
  await user.click(screen.getByRole("button", { name: title }));
  await user.click(await screen.findByRole("menuitemradio", { name: item }));
}

describe("DataTable: the table", () => {
  it("is a native table named by its label, with a header per visible column", () => {
    render(<Harness data={FEW} />);
    const table = screen.getByRole("table", { name: "Payments" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((th) => th.textContent),
    ).toEqual(["Email", "Status", "Amount"]);
    expect(emails()).toEqual(FEW.map((payment) => payment.email));
  });

  // `text-end`, not `text-right`: the end of the line, so a right-to-left page aligns it left.
  it("aligns a column whose meta says end to the line's end, in its header and its cells", () => {
    render(<Harness data={FEW} />);
    expect(header("Amount").className).toContain("text-end");
    const firstRow = screen.getAllByRole("row")[1]!;
    const amount = within(firstRow).getAllByRole("cell")[2]!;
    expect(amount.textContent).toBe("1000");
    expect(amount.className).toContain("text-end");
  });

  it("says No results. in one cell across every column when nothing matches", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "nobody");
    const cell = screen.getByRole("cell", { name: "No results." });
    expect(cell.getAttribute("colspan")).toBe("4");
    expect(screen.getByRole("checkbox", { name: "Select all rows on this page" })).toHaveProperty(
      "disabled",
      true,
    );
  });

  it("takes its own words for an empty page", () => {
    render(
      <DataTable columns={COLUMNS} data={[]}>
        <DataTableContent aria-label="Payments" empty="Nothing here yet." />
      </DataTable>,
    );
    expect(screen.getByRole("cell", { name: "Nothing here yet." })).toBeTruthy();
  });

  it("throws a part outside a DataTable, and a filter on a column the table lacks", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<DataTableContent />)).toThrow(/inside a DataTable/);
    expect(() => render(<Harness filterColumn="missing" />)).toThrow(/no column "missing"/);
    error.mockRestore();
  });
});

describe("DataTable: sorting", () => {
  it("sorts from the header's menu and marks the th with aria-sort", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} />);
    expect(header("Email").getAttribute("aria-sort")).toBeNull();
    // The header's button names the column and opens a menu.
    const trigger = screen.getByRole("button", { name: "Email" });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");

    await sortBy(user, "Email", "Descending");
    expect(header("Email").getAttribute("aria-sort")).toBe("descending");
    expect(emails()).toEqual(FEW.map((payment) => payment.email).reverse());

    await sortBy(user, "Email", "Ascending");
    expect(header("Email").getAttribute("aria-sort")).toBe("ascending");
    expect(emails()[0]).toBe("user01@example.com");
  });

  it("checks the current direction in the menu, and moves aria-sort to the one sorted column", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} />);
    await sortBy(user, "Amount", "Ascending");
    expect(header("Amount").getAttribute("aria-sort")).toBe("ascending");
    expect(emails()[0]).toBe("user04@example.com");

    await user.click(screen.getByRole("button", { name: "Email" }));
    expect(
      (await screen.findByRole("menuitemradio", { name: "Ascending" })).getAttribute(
        "aria-checked",
      ),
    ).toBe("false");
    await user.keyboard("{Escape}");
    await sortBy(user, "Email", "Ascending");
    expect(header("Amount").getAttribute("aria-sort")).toBeNull();
    expect(header("Email").getAttribute("aria-sort")).toBe("ascending");
  });

  it("shows the title alone on a column that cannot sort", () => {
    render(<Harness data={FEW} />);
    expect(screen.queryByRole("button", { name: "Status" })).toBeNull();
    expect(header("Status").getAttribute("aria-sort")).toBeNull();
  });

  it("hides a column from its header's menu", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} />);
    await user.click(screen.getByRole("button", { name: "Email" }));
    await user.click(await screen.findByRole("menuitem", { name: "Hide column" }));
    expect(screen.queryByRole("columnheader", { name: /Email/ })).toBeNull();
    expect(screen.queryByText("user01@example.com")).toBeNull();
  });

  it("sorts from the keyboard: Enter opens the menu, the arrows move, Enter picks", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} />);
    screen.getByRole("button", { name: "Email" }).focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("menu")).toBeTruthy();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(header("Email").getAttribute("aria-sort")).toBe("descending");
    // Focus goes back to the header's button.
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Email" }));
  });

  it("calls onSortingChange with the new sort, and stays where the caller holds it", async () => {
    const user = userEvent.setup();
    const onSortingChange = vi.fn();
    render(<Harness data={FEW} sorting={[]} onSortingChange={onSortingChange} />);
    await sortBy(user, "Email", "Descending");
    expect(onSortingChange).toHaveBeenLastCalledWith([{ id: "email", desc: true }]);
    // Controlled, and the caller kept it: nothing moved.
    expect(header("Email").getAttribute("aria-sort")).toBeNull();
    expect(emails()[0]).toBe("user01@example.com");
  });

  it("follows a controlled sort the caller updates, and starts from defaultSorting", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [sorting, setSorting] = React.useState<DataTableSortingState>([
        { id: "amount", desc: false },
      ]);
      return (
        <>
          <Harness data={FEW} sorting={sorting} onSortingChange={setSorting} />
          <output>{JSON.stringify(sorting)}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(header("Amount").getAttribute("aria-sort")).toBe("ascending");
    await sortBy(user, "Email", "Descending");
    expect(screen.getByRole("status").textContent).toBe('[{"id":"email","desc":true}]');
    expect(header("Email").getAttribute("aria-sort")).toBe("descending");
  });

  it("starts an uncontrolled table from defaultSorting", () => {
    render(<Harness data={FEW} defaultSorting={[{ id: "amount", desc: false }]} />);
    expect(header("Amount").getAttribute("aria-sort")).toBe("ascending");
    expect(emails()[0]).toBe("user04@example.com");
  });
});

describe("DataTable: filtering", () => {
  it("filters across every column from a named search field, and announces the count", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const field = screen.getByRole("searchbox", { name: "Filter rows" });
    await user.type(field, "failed");
    expect(emails()).toEqual([
      "user04@example.com",
      "user08@example.com",
      "user12@example.com",
      "user16@example.com",
      "user20@example.com",
      "user24@example.com",
    ]);
    // The pager's range is a polite live region: with one page it is the count.
    const count = screen.getByText("6");
    expect(count.closest("[aria-live]")?.getAttribute("aria-live")).toBe("polite");
  });

  it("filters one column when it names one", async () => {
    const user = userEvent.setup();
    render(<Harness filterColumn="email" />);
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "failed");
    expect(screen.getByRole("cell", { name: "No results." })).toBeTruthy();
    await user.clear(screen.getByRole("searchbox", { name: "Filter rows" }));
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "user2");
    expect(emails()).toEqual([
      "user20@example.com",
      "user21@example.com",
      "user22@example.com",
      "user23@example.com",
      "user24@example.com",
      "user25@example.com",
    ]);
  });

  it("clears the filter with Escape, back to every row", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} />);
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "nobody");
    await user.keyboard("{Escape}");
    expect(emails()).toHaveLength(4);
  });

  it("takes its label and reports a controlled global filter", async () => {
    const user = userEvent.setup();
    const onGlobalFilterChange = vi.fn();
    render(
      <DataTable
        columns={COLUMNS}
        data={FEW}
        globalFilter="user02"
        onGlobalFilterChange={onGlobalFilterChange}
      >
        <DataTableFilter label="Search payments" />
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    const field = screen.getByRole("searchbox", { name: "Search payments" });
    expect(field).toHaveProperty("value", "user02");
    expect(emails()).toEqual(["user02@example.com"]);
    await user.type(field, "x");
    expect(onGlobalFilterChange).toHaveBeenLastCalledWith("user02x");
    expect(emails()).toEqual(["user02@example.com"]);
  });

  it("reports column filters, and starts from defaultColumnFilters", async () => {
    const user = userEvent.setup();
    const onColumnFiltersChange = vi.fn();
    render(
      <Harness
        filterColumn="email"
        defaultColumnFilters={[{ id: "email", value: "user1" }]}
        onColumnFiltersChange={onColumnFiltersChange}
      />,
    );
    expect(screen.getByRole("searchbox", { name: "Filter rows" })).toHaveProperty("value", "user1");
    expect(emails()).toHaveLength(10);
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "5");
    expect(onColumnFiltersChange).toHaveBeenLastCalledWith([{ id: "email", value: "user15" }]);
    expect(emails()).toEqual(["user15@example.com"]);
  });
});

describe("DataTable: column visibility", () => {
  it("lists the columns that can hide behind a named button, as checked items", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    await user.click(screen.getByRole("button", { name: "Columns" }));
    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitemcheckbox");
    // The select column cannot hide; the Amount column takes its meta label.
    expect(items.map((item) => item.textContent)).toEqual(["Email", "Status", "Amount"]);
    expect(items.every((item) => item.getAttribute("aria-checked") === "true")).toBe(true);
  });

  it("hides and shows a column, and keeps the menu open between toggles", async () => {
    const user = userEvent.setup();
    const onColumnVisibilityChange = vi.fn();
    render(<Harness data={FEW} onColumnVisibilityChange={onColumnVisibilityChange} />);
    await user.click(screen.getByRole("button", { name: "Columns" }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Status" }));
    // While the menu is open the page behind it is hidden from assistive technology.
    expect(screen.queryByRole("columnheader", { name: "Status", hidden: true })).toBeNull();
    expect(onColumnVisibilityChange).toHaveBeenLastCalledWith({ status: false });
    const status = screen.getByRole("menuitemcheckbox", { name: "Status" });
    expect(status.getAttribute("aria-checked")).toBe("false");
    await user.click(status);
    expect(screen.getByRole("columnheader", { name: "Status", hidden: true })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Columns" }));
  });

  it("starts from defaultColumnVisibility, and follows a controlled one", () => {
    const { rerender } = render(<Harness data={FEW} defaultColumnVisibility={{ status: false }} />);
    expect(screen.queryByRole("columnheader", { name: "Status" })).toBeNull();
    rerender(<Harness data={FEW} columnVisibility={{ email: false }} />);
    expect(screen.queryByRole("columnheader", { name: /Email/ })).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Status" })).toBeTruthy();
  });

  it("names the trigger and the menu in another language", async () => {
    const user = userEvent.setup();
    render(
      <DataTable columns={COLUMNS} data={FEW}>
        <DataTableViewOptions label="Columnas" menuLabel="Mostrar columnas" />
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    await user.click(screen.getByRole("button", { name: "Columnas" }));
    expect(await screen.findByText("Mostrar columnas")).toBeTruthy();
  });

  it("will not hide the last column left showing, in the Columns menu", async () => {
    const user = userEvent.setup();
    const onColumnVisibilityChange = vi.fn();
    render(
      <Harness
        data={FEW}
        selectable
        defaultColumnVisibility={{ amount: false }}
        onColumnVisibilityChange={onColumnVisibilityChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Columns" }));
    const email = await screen.findByRole("menuitemcheckbox", { name: "Email" });
    expect(email.getAttribute("aria-disabled")).toBeNull();
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Status" }));
    // Email is the one data column left (the checkbox column does not count): it cannot go.
    expect(email.getAttribute("aria-disabled")).toBe("true");
    expect(email.getAttribute("aria-checked")).toBe("true");
    onColumnVisibilityChange.mockClear();
    await user.click(email);
    expect(onColumnVisibilityChange).not.toHaveBeenCalled();
    expect(screen.getByRole("columnheader", { name: /Email/, hidden: true })).toBeTruthy();
    // A hidden column can still come back, and then Email can go again.
    await user.click(screen.getByRole("menuitemcheckbox", { name: "Amount" }));
    expect(email.getAttribute("aria-disabled")).toBeNull();
  });

  it("will not hide the last column left showing, from its header's menu", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} defaultColumnVisibility={{ status: false, amount: false }} />);
    await user.click(screen.getByRole("button", { name: "Email" }));
    const hide = await screen.findByRole("menuitem", { name: "Hide column" });
    expect(hide.getAttribute("aria-disabled")).toBe("true");
    await user.click(hide);
    expect(screen.getByRole("columnheader", { name: /Email/, hidden: true })).toBeTruthy();
  });
});

describe("DataTable: row selection", () => {
  it("names every checkbox, and marks a selected row", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    expect(screen.getByRole("checkbox", { name: "Select all rows on this page" })).toBeTruthy();
    const row = screen.getByRole("checkbox", { name: "Select user02@example.com" });
    await user.click(row);
    expect(row.getAttribute("aria-checked")).toBe("true");
    expect(row.closest("tr")?.getAttribute("data-state")).toBe("selected");
    expect(screen.getByText("1 of 4 selected")).toBeTruthy();
  });

  it("shows the header checkbox mixed while some rows on the page are selected", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    const all = screen.getByRole("checkbox", { name: "Select all rows on this page" });
    expect(all.getAttribute("aria-checked")).toBe("false");
    await user.click(screen.getByRole("checkbox", { name: "Select user01@example.com" }));
    expect(all.getAttribute("aria-checked")).toBe("mixed");
    await user.click(all);
    expect(all.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByText("4 of 4 selected")).toBeTruthy();
    await user.click(all);
    expect(all.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByText("0 of 4 selected")).toBeTruthy();
  });

  it("selects the page only, from the header, and keeps the selection across pages", async () => {
    const user = userEvent.setup();
    const onRowSelectionChange = vi.fn();
    render(<Harness selectable onRowSelectionChange={onRowSelectionChange} />);
    await user.click(screen.getByRole("checkbox", { name: "Select all rows on this page" }));
    expect(screen.getByText("10 of 25 selected")).toBeTruthy();
    expect(Object.keys(onRowSelectionChange.mock.lastCall![0])).toHaveLength(10);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(
      screen
        .getByRole("checkbox", { name: "Select all rows on this page" })
        .getAttribute("aria-checked"),
    ).toBe("false");
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    expect(
      screen
        .getByRole("checkbox", { name: "Select all rows on this page" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("follows the row through a sort, by getRowId", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    await user.click(screen.getByRole("checkbox", { name: "Select user01@example.com" }));
    await sortBy(user, "Email", "Descending");
    expect(
      screen
        .getByRole("checkbox", { name: "Select user01@example.com" })
        .getAttribute("aria-checked"),
    ).toBe("true");
    expect(
      screen
        .getByRole("checkbox", { name: "Select user04@example.com" })
        .getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("toggles a row from the keyboard with Space", async () => {
    const user = userEvent.setup();
    render(<Harness data={FEW} selectable />);
    screen.getByRole("checkbox", { name: "Select user03@example.com" }).focus();
    await user.keyboard(" ");
    expect(
      screen
        .getByRole("checkbox", { name: "Select user03@example.com" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("disables the rows a selectable function refuses, and takes its own names", () => {
    render(
      <Harness
        data={FEW}
        selectable={(row) => row.status !== "failed"}
        selectAllLabel="Seleccionar la página"
        selectRowLabel={(row) => `Seleccionar ${row.id}`}
      />,
    );
    expect(screen.getByRole("checkbox", { name: "Seleccionar la página" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Seleccionar p04" })).toHaveProperty(
      "disabled",
      true,
    );
    expect(screen.getByRole("checkbox", { name: "Seleccionar p01" })).toHaveProperty(
      "disabled",
      false,
    );
  });

  it("follows a controlled selection, and starts from defaultRowSelection", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [selection, setSelection] = React.useState<DataTableRowSelectionState>({ p02: true });
      return (
        <Harness
          data={FEW}
          selectable
          rowSelection={selection}
          onRowSelectionChange={setSelection}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText("1 of 4 selected")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Select user03@example.com" }));
    expect(screen.getByText("2 of 4 selected")).toBeTruthy();
  });

  it("keeps a controlled selection the caller does not update", async () => {
    const user = userEvent.setup();
    const onRowSelectionChange = vi.fn();
    render(
      <Harness
        data={FEW}
        selectable
        rowSelection={{}}
        onRowSelectionChange={onRowSelectionChange}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Select user01@example.com" }));
    expect(onRowSelectionChange).toHaveBeenLastCalledWith({ p01: true });
    expect(screen.getByText("0 of 4 selected")).toBeTruthy();
  });

  // A refused change must not leak into the next one: the next toggle is built from the
  // selection the reader sees, not from the one the parent turned down.
  it("builds the next change from the shown selection after the caller refuses one", async () => {
    const user = userEvent.setup();
    const received: DataTableRowSelectionState[] = [];
    function Capped() {
      const [selection, setSelection] = React.useState<DataTableRowSelectionState>({
        p01: true,
        p02: true,
        p03: true,
      });
      return (
        <Harness
          data={FEW}
          selectable
          rowSelection={selection}
          onRowSelectionChange={(next) => {
            received.push(next);
            // At most three rows: a fourth is refused, and the selection stays as it is.
            if (Object.values(next).filter(Boolean).length <= 3) setSelection(next);
          }}
        />
      );
    }
    render(<Capped />);
    expect(screen.getByText("3 of 4 selected")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Select user04@example.com" }));
    expect(received.at(-1)).toEqual({ p01: true, p02: true, p03: true, p04: true });
    expect(screen.getByText("3 of 4 selected")).toBeTruthy();

    await user.click(screen.getByRole("checkbox", { name: "Select user01@example.com" }));
    // Built from p01-p03, the shown selection: p04, refused, is not in it.
    expect(received.at(-1)).toEqual({ p02: true, p03: true });
    expect(screen.getByText("2 of 4 selected")).toBeTruthy();
  });

  it("starts from defaultRowSelection", () => {
    render(<Harness data={FEW} selectable defaultRowSelection={{ p03: true }} />);
    expect(
      screen
        .getByRole("checkbox", { name: "Select user03@example.com" })
        .getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("hands its table to a part of the caller's through useDataTable", async () => {
    const user = userEvent.setup();
    function Selected() {
      const table = useDataTable<Payment>();
      return (
        <p>
          Chosen:{" "}
          {table
            .getSelectedRowModel()
            .rows.map((row) => row.original.id)
            .join(",")}
        </p>
      );
    }
    render(
      <Harness data={FEW} selectable>
        <Selected />
      </Harness>,
    );
    await user.click(screen.getByRole("checkbox", { name: "Select user02@example.com" }));
    expect(screen.getByText("Chosen: p02")).toBeTruthy();
  });
});

describe("DataTableSelectionCount", () => {
  it("counts the selected rows of those that match, wherever it is placed", async () => {
    const user = userEvent.setup();
    render(
      <DataTable columns={COLUMNS} data={FEW} getRowId={(row) => row.id} selectable>
        <DataTableToolbar>
          <DataTableFilter />
          <DataTableSelectionCount label={(selected, total) => `${selected} of ${total} chosen`} />
        </DataTableToolbar>
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    expect(screen.getByText("0 of 4 chosen")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Select user02@example.com" }));
    expect(screen.getByText("1 of 4 chosen")).toBeTruthy();
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "user03");
    expect(screen.getByText("0 of 1 chosen")).toBeTruthy();
  });
});

describe("DataTable: pagination", () => {
  it("pages ten rows at a time through the named pager", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(emails()).toHaveLength(10);
    expect(screen.getByText("1–10")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous page" })).toHaveProperty("disabled", true);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("11–20")).toBeTruthy();
    expect(emails()[0]).toBe("user11@example.com");
    await user.click(screen.getByRole("button", { name: "Last page" }));
    expect(screen.getByText("21–25")).toBeTruthy();
    expect(emails()).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty("disabled", true);
    await user.click(screen.getByRole("button", { name: "First page" }));
    expect(emails()[0]).toBe("user01@example.com");
  });

  it("changes the page size and returns to the first page", async () => {
    const user = userEvent.setup();
    const onPaginationChange = vi.fn();
    render(<Harness onPaginationChange={onPaginationChange} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
    await user.click(await screen.findByRole("option", { name: "20" }));
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 0, pageSize: 20 });
    expect(emails()).toHaveLength(20);
    expect(screen.getByText("1–20")).toBeTruthy();
  });

  it("returns to the first page when a filter changes the rows", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.type(screen.getByRole("searchbox", { name: "Filter rows" }), "user1");
    expect(emails()[0]).toBe("user10@example.com");
  });

  it("is a count with one page", () => {
    render(<Harness data={FEW} />);
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
    expect(screen.getByText("rows")).toBeTruthy();
  });

  it("starts from defaultPagination, and follows a controlled page", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [pagination, setPagination] = React.useState<DataTablePaginationState>({
        pageIndex: 1,
        pageSize: 5,
      });
      return (
        <Harness
          pagination={pagination}
          onPaginationChange={setPagination}
          // A stable array, so the table does not reset its page.
          data={PAYMENTS}
        />
      );
    }
    render(<Controlled />);
    expect(screen.getByText("6–10")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("11–15")).toBeTruthy();
  });

  it("keeps a controlled page the caller does not update", async () => {
    const user = userEvent.setup();
    const onPaginationChange = vi.fn();
    render(
      <Harness
        pagination={{ pageIndex: 0, pageSize: 10 }}
        onPaginationChange={onPaginationChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(onPaginationChange).toHaveBeenLastCalledWith({ pageIndex: 1, pageSize: 10 });
    expect(screen.getByText("1–10")).toBeTruthy();
  });

  it("starts an uncontrolled table on defaultPagination", () => {
    render(<Harness defaultPagination={{ pageIndex: 2, pageSize: 10 }} />);
    expect(screen.getByText("21–25")).toBeTruthy();
  });

  it("closes the card below the scroller, outside the table, so it never scrolls away", () => {
    render(<Harness />);
    const pager = screen
      .getByRole("group", { name: "Pagination" })
      .closest("[data-slot=data-table-pagination]")!;
    const table = screen.getByRole("table", { name: "Payments" });
    // Not a part of the table, nor of the region that scrolls it sideways.
    expect(table.contains(pager)).toBe(false);
    expect(screen.getByRole("region", { name: "Payments" }).contains(pager)).toBe(false);
    expect(pager.parentElement).toBe(
      screen.getByRole("region", { name: "Payments" }).parentElement,
    );
  });

  it("names the position once for assistive technology, however it is drawn", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByText("Page 1 of 3")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeTruthy();
  });

  it("puts the selection count on the left of a selectable table, and keeps the range a live region", async () => {
    const user = userEvent.setup();
    render(<Harness selectable />);
    const pager = screen
      .getByRole("group", { name: "Pagination" })
      .closest("[data-slot=data-table-pagination]") as HTMLElement;
    expect(within(pager).getByText("0 of 25 selected")).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "Select user01@example.com" }));
    expect(within(pager).getByText("1 of 25 selected")).toBeTruthy();
    const live = pager.querySelector("[aria-live=polite]")!;
    expect(live.textContent).toMatch(/1–10\s*of\s*25/);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(live.textContent).toMatch(/11–20\s*of\s*25/);
  });

  it("words the selection count with selectionLabel", () => {
    render(
      <DataTable columns={COLUMNS} data={FEW} selectable defaultRowSelection={{ "0": true }}>
        <DataTableContent aria-label="Payments">
          <DataTablePagination
            selectionLabel={(selected, total) => `${selected}/${total} chosen`}
          />
        </DataTableContent>
      </DataTable>,
    );
    expect(screen.getByText("1/4 chosen")).toBeTruthy();
  });
});

describe("DataTablePagination: the pager", () => {
  it("is a count in its unit with one page, and has no pager button at all", () => {
    render(
      <DataTable columns={COLUMNS} data={FEW} sortable={false}>
        <DataTableContent aria-label="Payments">
          <DataTablePagination unit="runs" />
        </DataTableContent>
      </DataTable>,
    );
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("runs")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("names the four pager buttons, and disables each end where it is", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const button = (name: string) => screen.getByRole("button", { name });
    expect(button("First page")).toHaveProperty("disabled", true);
    expect(button("Previous page")).toHaveProperty("disabled", true);
    expect(button("Next page")).toHaveProperty("disabled", false);
    expect(button("Last page")).toHaveProperty("disabled", false);
    await user.click(button("Last page"));
    expect(button("Next page")).toHaveProperty("disabled", true);
    expect(button("Last page")).toHaveProperty("disabled", true);
    expect(button("First page")).toHaveProperty("disabled", false);
  });

  it("announces the range in a polite live region", () => {
    render(<Harness defaultPagination={{ pageIndex: 1, pageSize: 10 }} />);
    expect(screen.getByText("11–20").parentElement?.getAttribute("aria-live")).toBe("polite");
  });

  it("disables the pager while the count loads, and draws no range", () => {
    render(
      <DataTable columns={COLUMNS} data={PAYMENTS}>
        <DataTableContent aria-label="Payments">
          <DataTablePagination loading />
        </DataTableContent>
      </DataTable>,
    );
    for (const name of ["First page", "Previous page", "Next page", "Last page"]) {
      expect(screen.getByRole("button", { name })).toHaveProperty("disabled", true);
    }
    expect(screen.queryByText("1–10")).toBeNull();
  });

  it("takes every word it draws from props", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={COLUMNS}
        data={PAYMENTS}
        defaultPagination={{ pageIndex: 1, pageSize: 10 }}
      >
        <DataTableContent aria-label="Payments">
          <DataTablePagination
            rowsPerPageLabel="Lignes par page"
            pageLabel="Page"
            ofLabel="sur"
            paginationLabel="Pagination des résultats"
            firstPageLabel="Première page"
            previousPageLabel="Page précédente"
            nextPageLabel="Page suivante"
            lastPageLabel="Dernière page"
          />
        </DataTableContent>
      </DataTable>,
    );
    expect(screen.getByRole("group", { name: "Pagination des résultats" })).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "Lignes par page" })).toBeTruthy();
    expect(screen.getByText("11–20").parentElement?.textContent).toContain("sur");
    expect(screen.getByText("Page 2 sur 3")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
    for (const name of ["Première page", "Page précédente", "Page suivante", "Dernière page"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy();
    }
    await user.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(screen.getByText("21–25")).toBeTruthy();
    expect(screen.queryByText("of")).toBeNull();
  });
});

describe("DataTableFrame", () => {
  function Framed({ label, title = true }: { label?: string; title?: boolean }) {
    return (
      <DataTable columns={COLUMNS} data={FEW}>
        <DataTableFrame>
          {title ? (
            <DataTableFrameHeader>
              <DataTableFrameTitle>Fleet monitor</DataTableFrameTitle>
            </DataTableFrameHeader>
          ) : null}
          <DataTableContent aria-label={label} />
        </DataTableFrame>
      </DataTable>
    );
  }

  it("names the table after its title", () => {
    render(<Framed />);
    expect(screen.getByRole("table", { name: "Fleet monitor" })).toBeTruthy();
  });

  it("leaves an aria-label on the table in charge", () => {
    render(<Framed label="Robots" />);
    expect(screen.getByRole("table", { name: "Robots" })).toBeTruthy();
  });

  it("adds no reference when the frame has no title", () => {
    render(<Framed title={false} />);
    expect(screen.getByRole("table").hasAttribute("aria-labelledby")).toBe(false);
  });
});

describe("DataTable: a table the reader only reads", () => {
  type Line = { item: string; qty: number; price: number };
  const LINES: Line[] = [
    { item: "Bolts", qty: 2, price: 20 },
    { item: "Nuts", qty: 1, price: 15.5 },
    { item: "Washers", qty: 4, price: 32 },
  ];
  const line = createDataTableColumnHelper<Line>();
  const LINE_COLUMNS = line.columns([
    line.accessor("item", { header: "Item", footer: "Total" }),
    line.accessor("qty", { header: "Qty", meta: { align: "end" } }),
    line.accessor("price", {
      header: "Price",
      footer: ({ table }) =>
        table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.price, 0),
      meta: { align: "end" },
    }),
  ]);

  it("draws plain headers with sortable={false}: no button, no menu, the rows in data order", () => {
    const unsorted = [LINES[2]!, LINES[0]!, LINES[1]!];
    render(
      <DataTable
        columns={LINE_COLUMNS}
        data={unsorted}
        sortable={false}
        paginated={false}
        // A sort the table was handed is not applied while the reader cannot sort.
        defaultSorting={[{ id: "item", desc: false }]}
      >
        <DataTableContent aria-label="Order" />
      </DataTable>,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("columnheader", { name: "Item" }).hasAttribute("aria-sort")).toBe(
      false,
    );
    const body = screen.getAllByRole("rowgroup")[1]!;
    expect(
      within(body)
        .getAllByRole("row")
        .map((row) => within(row).getAllByRole("cell")[0]!.textContent),
    ).toEqual(["Washers", "Bolts", "Nuts"]);
  });

  it("makes the summary row's label its row header, past the checkbox column of a selectable table", () => {
    render(
      <DataTable columns={LINE_COLUMNS} data={LINES} sortable={false} paginated={false} selectable>
        <DataTableContent aria-label="Order" />
      </DataTable>,
    );
    const footer = screen.getAllByRole("rowgroup")[2]!;
    const label = within(footer).getByRole("rowheader", { name: "Total" });
    expect(label.getAttribute("scope")).toBe("row");
    // The checkbox column's footer cell stays an empty cell, not the label.
    expect(within(footer).getAllByRole("cell")[0]!.textContent).toBe("");
  });

  it("keeps every row on one page with paginated={false}", () => {
    render(
      <DataTable columns={COLUMNS} data={PAYMENTS} paginated={false}>
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    expect(emails()).toHaveLength(25);
  });

  it("shows only the first page without paginated={false}, which is what the prop is for", () => {
    render(
      <DataTable columns={COLUMNS} data={PAYMENTS}>
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    expect(emails()).toHaveLength(10);
  });

  it("writes a summary row from the columns' footer, in a tfoot after the body", () => {
    render(
      <DataTable columns={LINE_COLUMNS} data={LINES} sortable={false} paginated={false}>
        <DataTableContent aria-label="Order" />
      </DataTable>,
    );
    const groups = screen.getAllByRole("rowgroup");
    expect(groups).toHaveLength(3);
    const footer = groups[2]!;
    expect(footer.tagName).toBe("TFOOT");
    // The label is the row's header; the figures are its cells.
    expect(within(footer).getByRole("rowheader", { name: "Total" })).toBeTruthy();
    expect(
      within(footer)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["", "67.5"]);
  });

  it("writes no summary row when no column has a footer", () => {
    render(
      <DataTable columns={COLUMNS} data={FEW} paginated={false}>
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    expect(screen.getAllByRole("rowgroup")).toHaveLength(2);
  });

  it("is named by its caption", () => {
    render(
      <DataTable columns={LINE_COLUMNS} data={LINES} sortable={false} paginated={false}>
        <DataTableContent caption="Items in the current order." />
      </DataTable>,
    );
    expect(screen.getByRole("table", { name: "Items in the current order." })).toBeTruthy();
  });

  it("marks a row selected from the state alone, with no checkbox column", () => {
    render(
      <DataTable
        columns={COLUMNS}
        data={FEW}
        getRowId={(row) => row.id}
        paginated={false}
        defaultRowSelection={{ p02: true }}
      >
        <DataTableContent aria-label="Payments" />
      </DataTable>,
    );
    expect(screen.queryByRole("checkbox")).toBeNull();
    const row = screen.getByRole("cell", { name: "user02@example.com" }).closest("tr")!;
    expect(row.getAttribute("data-state")).toBe("selected");
  });
});

describe("DataTable: a warning for rows a table without a pager would hide", () => {
  function table(props: Partial<React.ComponentProps<typeof DataTable<Payment>>>, pager = false) {
    return (
      <DataTable columns={COLUMNS} data={PAYMENTS} {...props}>
        <DataTableContent aria-label="Payments">
          {pager ? <DataTablePagination /> : null}
        </DataTableContent>
      </DataTable>
    );
  }

  it("warns once in development when rows past the first page have no pager to reach them", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { rerender } = render(table({}));
      rerender(table({}));
      expect(warn).toHaveBeenCalledTimes(1);
      expect(String(warn.mock.calls[0]![0])).toMatch(/paginated=\{false\}|DataTablePagination/);
    } finally {
      warn.mockRestore();
    }
  });

  it("stays quiet with a pager, with paginated={false}, or when every row fits one page", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(table({}, true));
      render(table({ paginated: false }));
      render(table({ data: FEW }));
      expect(warn).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });
});
