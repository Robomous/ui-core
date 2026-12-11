/**
 * The words a part draws are props with the English text as their default (CONTRIBUTING, *Words
 * a component draws*). For each part: the default accessible name or text, then an override that
 * replaces it, so another language needs no fork.
 */

import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BreadcrumbEllipsis } from "../../src/components/breadcrumb";
import { CodeBlock } from "../../src/components/code-block";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxValue,
} from "../../src/components/combobox";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "../../src/components/dialog";
import { ErrorMessage } from "../../src/components/error";
import { FilterParamsBar, type FilterDefinition } from "../../src/components/filter-params";
import { PaginationEllipsis } from "../../src/components/pagination";
import { SearchInput } from "../../src/components/search-input";
import { Sheet, SheetContent, SheetTitle } from "../../src/components/sheet";
import { Spinner } from "../../src/components/spinner";

afterEach(() => vi.restoreAllMocks());

describe("Dialog and Sheet close buttons", () => {
  const dialog = (props: React.ComponentProps<typeof DialogContent> = {}) => (
    <Dialog open>
      <DialogContent {...props}>
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>
  );

  it("names the corner button of DialogContent 'Close' and lets closeLabel replace it", () => {
    const { unmount } = render(dialog());
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    unmount();
    render(dialog({ closeLabel: "Cerrar" }));
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("names the footer's Close button 'Close' and lets closeLabel replace it", () => {
    const footer = (closeLabel?: string) => (
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Title</DialogTitle>
          <DialogFooter showCloseButton closeLabel={closeLabel} />
        </DialogContent>
      </Dialog>
    );
    const { unmount } = render(footer());
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    unmount();
    render(footer("Cerrar"));
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });

  it("names the corner button of SheetContent 'Close' and lets closeLabel replace it", () => {
    const sheet = (closeLabel?: string) => (
      <Sheet open>
        <SheetContent closeLabel={closeLabel}>
          <SheetTitle>Title</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    const { unmount } = render(sheet());
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    unmount();
    render(sheet("Cerrar"));
    expect(screen.getByRole("button", { name: "Cerrar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  });
});

describe("Combobox buttons", () => {
  const fruit = ["apple", "banana"];

  it("names the trigger 'Show options' and the clear button 'Clear' by default", () => {
    render(
      <Combobox items={fruit} defaultValue="apple">
        <ComboboxInput aria-label="Fruit" showClear />
      </Combobox>,
    );
    expect(screen.getByRole("button", { name: "Show options" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Clear" })).toBeTruthy();
  });

  it("renames them through ComboboxInput's triggerLabel and clearLabel", () => {
    render(
      <Combobox items={fruit} defaultValue="apple">
        <ComboboxInput aria-label="Fruit" showClear triggerLabel="Mostrar" clearLabel="Borrar" />
      </Combobox>,
    );
    expect(screen.getByRole("button", { name: "Mostrar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Borrar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Show options" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });

  it("renames a ComboboxTrigger used on its own through its label", () => {
    render(
      <Combobox items={fruit}>
        <ComboboxInput aria-label="Fruit" showTrigger={false} />
        <ComboboxTrigger label="Mostrar" />
      </Combobox>,
    );
    expect(screen.getByRole("button", { name: "Mostrar" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Show options" })).toBeNull();
  });

  it("names a chip's remove button 'Remove <text>' and lets removeLabel replace it", () => {
    render(
      <Combobox items={fruit} multiple defaultValue={["apple", "banana"]}>
        <ComboboxChips>
          <ComboboxValue>
            {(values: string[]) =>
              values.map((value) => (
                <ComboboxChip
                  key={value}
                  removeLabel={value === "banana" ? "Quitar banana" : undefined}
                >
                  {value}
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxChipsInput aria-label="Fruits" />
        </ComboboxChips>
      </Combobox>,
    );
    expect(screen.getByRole("button", { name: "Remove apple" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Quitar banana" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Remove banana" })).toBeNull();
  });
});

describe("ellipses", () => {
  it("PaginationEllipsis says 'More pages' and lets label replace it", () => {
    const { unmount } = render(<PaginationEllipsis />);
    expect(screen.getByText("More pages")).toBeTruthy();
    unmount();
    render(<PaginationEllipsis label="Más páginas" />);
    expect(screen.getByText("Más páginas")).toBeTruthy();
    expect(screen.queryByText("More pages")).toBeNull();
  });

  it("BreadcrumbEllipsis says 'More' and lets label replace it", () => {
    const { unmount } = render(<BreadcrumbEllipsis />);
    expect(screen.getByText("More")).toBeTruthy();
    unmount();
    render(<BreadcrumbEllipsis label="Más" />);
    expect(screen.getByText("Más")).toBeTruthy();
    expect(screen.queryByText("More")).toBeNull();
  });
});

describe("Spinner", () => {
  it("is a status named 'Loading', and label replaces the name", () => {
    const { unmount } = render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
    unmount();
    render(<Spinner label="Cargando" />);
    expect(screen.getByRole("status", { name: "Cargando" })).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Loading" })).toBeNull();
  });
});

describe("SearchInput clearLabel", () => {
  it("names the clear button 'Clear search' and lets clearLabel replace it", () => {
    const { unmount } = render(<SearchInput aria-label="Search" defaultValue="atlas" />);
    expect(screen.getByRole("button", { name: "Clear search" })).toBeTruthy();
    unmount();
    render(<SearchInput aria-label="Buscar" defaultValue="atlas" clearLabel="Borrar búsqueda" />);
    expect(screen.getByRole("button", { name: "Borrar búsqueda" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });
});

describe("ErrorMessage words", () => {
  const detail = { message: "Upload failed.", action: undefined, link: "https://example.com/help" };

  it("reads 'Error:' first, 'Learn more' for a link and '(opens in a new tab)' by default", () => {
    render(<ErrorMessage error={detail} />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Error: Upload failed.");
    expect(
      within(alert).getByRole("link", { name: "Learn more (opens in a new tab)" }),
    ).toBeTruthy();
  });

  it("lets errorLabel, learnMoreLabel and newTabLabel replace them", () => {
    render(
      <ErrorMessage
        error={detail}
        errorLabel="Fallo:"
        learnMoreLabel="Saber más"
        newTabLabel="(se abre en otra pestaña)"
      />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("Fallo: Upload failed.");
    expect(
      within(alert).getByRole("link", { name: "Saber más (se abre en otra pestaña)" }),
    ).toBeTruthy();
    expect(alert.textContent).not.toContain("Error:");
    expect(alert.textContent).not.toContain("Learn more");
  });
});

describe("CodeBlock words", () => {
  const variants = [
    { label: "npm", code: "npm i", filename: "a.sh" },
    { label: "pnpm", code: "pnpm add", filename: "a.sh" },
  ];

  it("names the copy button 'Copy code' and the tab row and picker 'Language'", () => {
    const { unmount } = render(<CodeBlock variants={variants} switcher="tabs" />);
    expect(screen.getByRole("button", { name: "Copy code" })).toBeTruthy();
    expect(screen.getByRole("tablist", { name: "Language" })).toBeTruthy();
    unmount();
    render(<CodeBlock variants={variants} />);
    expect(screen.getByRole("combobox", { name: "Language" })).toBeTruthy();
  });

  it("lets copyLabel and languageLabel replace them", () => {
    const { unmount } = render(
      <CodeBlock variants={variants} switcher="tabs" copyLabel="Copiar" languageLabel="Lenguaje" />,
    );
    expect(screen.getByRole("button", { name: "Copiar" })).toBeTruthy();
    expect(screen.getByRole("tablist", { name: "Lenguaje" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Copy code" })).toBeNull();
    unmount();
    render(<CodeBlock variants={variants} copyLabel="Copiar" languageLabel="Lenguaje" />);
    expect(screen.getByRole("combobox", { name: "Lenguaje" })).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "Language" })).toBeNull();
  });

  it("names a line's link 'Line <n>' and lets lineLabel replace it", () => {
    const { unmount } = render(<CodeBlock code={"a\nb"} referenceable />);
    expect(screen.getByRole("link", { name: "Line 2" })).toBeTruthy();
    unmount();
    render(<CodeBlock code={"a\nb"} referenceable lineLabel={(line) => `Línea ${line}`} />);
    expect(screen.getByRole("link", { name: "Línea 2" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Line 2" })).toBeNull();
  });

  it("marks a diff 'Added:' and 'Removed:' and lets addedLabel and removedLabel replace them", () => {
    const { container, unmount } = render(
      <CodeBlock code={"a\nb\nc"} addedLines={[2]} removedLines={[3]} />,
    );
    const marks = () => [...container.querySelectorAll(".sr-only")].map((node) => node.textContent);
    expect(marks()).toContain("Added: ");
    expect(marks()).toContain("Removed: ");
    unmount();
    const custom = render(
      <CodeBlock
        code={"a\nb\nc"}
        addedLines={[2]}
        removedLines={[3]}
        addedLabel="Añadida:"
        removedLabel="Eliminada:"
      />,
    );
    const texts = [...custom.container.querySelectorAll(".sr-only")].map(
      (node) => node.textContent,
    );
    expect(texts).toContain("Añadida: ");
    expect(texts).toContain("Eliminada: ");
    expect(texts).not.toContain("Added: ");
  });

  describe("as a scroll region", () => {
    const overflow = () => {
      vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100);
      vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(100);
      vi.spyOn(Element.prototype, "scrollHeight", "get").mockReturnValue(100);
      vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(500);
    };

    it("is named for its file, or 'Code', and sourceLabel replaces either", () => {
      overflow();
      const { unmount } = render(<CodeBlock code="a" filename="a.ts" />);
      expect(screen.getByRole("region", { name: "a.ts source" })).toBeTruthy();
      unmount();
      render(<CodeBlock code="a" filename="a.ts" sourceLabel="Código" />);
      expect(screen.getByRole("region", { name: "Código" })).toBeTruthy();
      expect(screen.queryByRole("region", { name: "a.ts source" })).toBeNull();
    });
  });
});

describe("FilterParamsBar words", () => {
  const filters: FilterDefinition[] = [
    {
      id: "site",
      label: "Site",
      options: [
        { value: "mty", label: "Monterrey DC-2" },
        { value: "gdl", label: "Guadalajara Hub" },
      ],
    },
    {
      id: "status",
      label: "Status",
      options: [{ value: "error", label: "Error" }],
      suggestion: "error",
    },
    {
      id: "team",
      label: "Team",
      options: [{ value: "acme", label: "Acme" }],
      readonly: true,
      note: "Set by the workspace.",
    },
  ];
  // Six more single-value filters, all applied, so "+n" appears at any width.
  const extra: FilterDefinition[] = ["a", "b", "c", "d", "e", "f"].map((id) => ({
    id,
    label: id.toUpperCase(),
    options: [{ value: "1", label: "One" }],
  }));
  const crowded = Object.fromEntries(extra.map((filter) => [filter.id, "1"]));

  const spanish = {
    "aria-label": "Filtros",
    addLabel: "Filtrar",
    filterByLabel: "Filtrar por",
    searchPlaceholder: "Buscar un filtro…",
    searchLabel: (filter: string) => `Buscar opciones de ${filter}`,
    optionsLabel: (filter: string) => `Opciones de ${filter}`,
    noMatchesLabel: "Sin coincidencias.",
    matchCountLabel: (count: number) => `${count} opciones`,
    applyLabel: "Aplicar",
    removeLabel: (filter: string) => `Quitar filtro ${filter}`,
    fixedLabel: (filter: string) => `Por qué ${filter} es fijo`,
    filterSetLabel: (filter: string, option: string) => `Filtro ${filter}: ${option}.`,
    filterRemovedLabel: (filter: string) => `Filtro ${filter} quitado.`,
    editLabel: (filter: string) => `Editar filtro ${filter}`,
    editHint: "Intro lo edita. Suprimir lo quita.",
    touchHint: "Toca uno para editarlo.",
    moreLabel: (count: number) => `${count} filtros más`,
    hiddenLabel: "Filtros ocultos",
    removeAllLabel: (count: number) => `Quitar estos ${count}`,
    clearLabel: "Borrar",
    clearedLabel: "Filtros borrados.",
    backLabel: "Volver a los filtros",
    clearFilterLabel: (filter: string) => `Borrar ${filter}`,
    anyLabel: "Cualquiera",
    pickOneLabel: "Elige uno",
    pickAnyLabel: "Elige varios",
  };

  it("says its English by default", async () => {
    render(<FilterParamsBar filters={filters} defaultValues={{ team: "acme" }} />);
    expect(screen.getByRole("toolbar", { name: "Filters" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Apply Status Error" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Why Team is fixed" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Filter" }));
    expect(await screen.findByRole("combobox", { name: "Filter by" })).toBeTruthy();
    expect(screen.getByPlaceholderText("Filter by site, status…")).toBeTruthy();
    await userEvent.click(screen.getByRole("option", { name: "Site: Any" }));
    expect(await screen.findByRole("combobox", { name: "Search Site options" })).toBeTruthy();
    expect(screen.getByRole("listbox", { name: "Site options" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Back to all filters" })).toBeTruthy();
    expect(screen.getByText("Pick one")).toBeTruthy();
    expect(screen.getByText("2 options").getAttribute("role")).toBe("status");
    await userEvent.keyboard("zzz");
    expect(
      screen.getAllByText("No matches.").some((n) => n.getAttribute("role") === "status"),
    ).toBe(true);
  });

  it("lets every word be replaced", async () => {
    render(
      <FilterParamsBar
        filters={[...filters, ...extra]}
        defaultValues={{ team: "acme", ...crowded }}
        {...spanish}
      />,
    );
    expect(screen.getByRole("toolbar", { name: "Filtros" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Por qué Team es fijo" })).toBeTruthy();
    const token = screen.getByRole("button", { name: "A: One" });
    expect(document.getElementById(token.getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "Intro lo edita. Suprimir lo quita.",
    );
    expect(screen.getByRole("button", { name: "Quitar filtro A" })).toBeTruthy();

    await userEvent.click(token);
    expect(await screen.findByRole("dialog", { name: "Editar filtro A" })).toBeTruthy();
    expect(screen.getByText("Elige uno")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Borrar A" })).toBeTruthy();
    await userEvent.keyboard("{Escape}");

    await userEvent.click(screen.getByRole("button", { name: "2 filtros más" }));
    expect(await screen.findByRole("listbox", { name: "Filtros ocultos" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Quitar estos 2" })).toBeTruthy();
    await userEvent.keyboard("{Escape}");

    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    expect(await screen.findByRole("combobox", { name: "Filtrar por" })).toBeTruthy();
    expect(screen.getByPlaceholderText("Buscar un filtro…")).toBeTruthy();
    await userEvent.click(screen.getByRole("option", { name: "Site: Cualquiera" }));
    expect(await screen.findByRole("combobox", { name: "Buscar opciones de Site" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Volver a los filtros" })).toBeTruthy();
    const list = screen.getByRole("listbox", { name: "Opciones de Site" });
    expect(screen.getByText("2 opciones").getAttribute("role")).toBe("status");
    await userEvent.click(within(list).getByRole("option", { name: "Monterrey DC-2" }));
    expect(screen.getByText("Filtro Site: Monterrey DC-2.").getAttribute("role")).toBe("status");
    await userEvent.click(screen.getByRole("button", { name: "Quitar filtro Site" }));
    expect(screen.getByText("Filtro Site quitado.")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(screen.getByText("Filtros borrados.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Aplicar Status Error" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Filtrar" }));
    await userEvent.click(await screen.findByRole("option", { name: "Site: Cualquiera" }));
    await userEvent.type(await screen.findByRole("combobox", { name: /Buscar opciones/ }), "zzz");
    expect(
      screen.getAllByText("Sin coincidencias.").some((n) => n.getAttribute("role") === "status"),
    ).toBe(true);
    expect(screen.queryByText("No matches.")).toBeNull();
    expect(screen.queryByRole("button", { name: "Filter" })).toBeNull();
  });

  it("says the phone drawer's hint in the reader's language", async () => {
    const width = window.innerWidth;
    window.innerWidth = 390;
    try {
      render(<FilterParamsBar filters={extra} defaultValues={crowded} {...spanish} />);
      await userEvent.click(screen.getByRole("button", { name: "1 filtros más" }));
      expect(await screen.findByText("Toca uno para editarlo.")).toBeTruthy();
    } finally {
      window.innerWidth = width;
    }
  });
});
