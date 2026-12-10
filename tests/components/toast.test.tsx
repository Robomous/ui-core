import type * as React from "react";
import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toast } from "sonner";
import { Toaster } from "../../src/components/toast";

afterEach(() => document.documentElement.classList.remove("dark"));

// sonner only mounts `[data-sonner-toaster]` once a toast exists (it maps
// over `filteredToasts` and returns `null` for every position while that
// list is empty), and the theme it stamps on that element lands in
// `data-sonner-theme`, not `data-theme`. A toast is fired here to bring the
// element into being; `waitFor` covers the render sonner does outside this
// call stack when it flushes the toast through its module-global store.
describe("typed toasts", () => {
  it("keep a neutral surface and carry their status in the icon", async () => {
    const { container } = render(<Toaster />);
    toast.success("Saved");
    await waitFor(() => {
      expect(container.querySelector('[data-type="success"]')).not.toBeNull();
    });
    const toastEl = container.querySelector('[data-type="success"]');
    expect(toastEl?.getAttribute("data-rich-colors")).not.toBe("true");
    expect(toastEl?.querySelector("[data-icon] svg")?.getAttribute("class")).toContain(
      "text-success",
    );
    const toaster = container.querySelector<HTMLElement>("[data-sonner-toaster]");
    expect(toaster?.style.getPropertyValue("--normal-bg")).toBe(
      "color-mix(in oklch, var(--muted) 50%, var(--popover))",
    );
  });

  it("give each status its own mark", async () => {
    const { container } = render(<Toaster />);
    toast.error("Failed");
    toast.warning("Almost full");
    toast.info("Queued");
    await waitFor(() => {
      expect(container.querySelector('[data-type="info"]')).not.toBeNull();
    });
    for (const [type, ink] of [
      ["error", "text-destructive"],
      ["warning", "text-warning"],
      ["info", "text-info"],
    ]) {
      expect(
        container.querySelector(`[data-type="${type}"] [data-icon] svg`)?.getAttribute("class"),
      ).toContain(ink);
    }
  });
});

describe("close button", () => {
  it("shows on a toast with no cancel button", async () => {
    const { container } = render(<Toaster />);
    toast("Queued", { action: { label: "Undo", onClick: () => {} } });
    await waitFor(() => {
      expect(container.querySelector("[data-close-button]")).not.toBeNull();
    });
  });

  // The X is drawn last, so it has to be last in the DOM for Tab to follow (WCAG 2.4.3).
  it("is the last stop of a toast, after its action", async () => {
    const { container } = render(<Toaster />);
    toast("Queued", { action: { label: "Undo", onClick: () => {} } });
    await waitFor(() => {
      expect(container.querySelector("[data-close-button]")).not.toBeNull();
    });
    const buttons = Array.from(container.querySelectorAll("[data-sonner-toast] button"));
    expect(buttons.map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual([
      "Undo",
      "Close toast",
    ]);
  });

  it("stays last when the toast gains its button in an update", async () => {
    const { container } = render(<Toaster />);
    const id = toast("Queued");
    await waitFor(() => {
      expect(container.querySelector("[data-close-button]")).not.toBeNull();
    });
    toast("Queued", { id, action: { label: "Undo", onClick: () => {} } });
    await waitFor(() => {
      expect(container.querySelector("[data-button]")).not.toBeNull();
    });
    const close = container.querySelector("[data-close-button]");
    await waitFor(() => {
      expect(close?.parentElement?.lastElementChild).toBe(close);
    });
  });
});

describe("toaster theme", () => {
  it("is light when <html> carries no class", async () => {
    const { container } = render(<Toaster />);
    toast("hi");
    await waitFor(() => {
      expect(
        container.querySelector("[data-sonner-toaster]")?.getAttribute("data-sonner-theme"),
      ).toBe("light");
    });
  });
  it("is dark when <html> carries .dark", async () => {
    document.documentElement.classList.add("dark");
    const { container } = render(<Toaster />);
    toast("hi");
    await waitFor(() => {
      expect(
        container.querySelector("[data-sonner-toaster]")?.getAttribute("data-sonner-theme"),
      ).toBe("dark");
    });
  });
  it("follows <html> from light to dark after mount, via the MutationObserver", async () => {
    const { container } = render(<Toaster />);
    toast("hi");
    await waitFor(() => {
      expect(
        container.querySelector("[data-sonner-toaster]")?.getAttribute("data-sonner-theme"),
      ).toBe("light");
    });
    document.documentElement.classList.add("dark");
    await waitFor(() => {
      expect(
        container.querySelector("[data-sonner-toaster]")?.getAttribute("data-sonner-theme"),
      ).toBe("dark");
    });
  });
});

// A caller's props merge with the toaster's own instead of replacing them (#103).
describe("caller props", () => {
  it("keeps the toast's classes when toastOptions brings its own, and adds the caller's", async () => {
    const { container } = render(
      <Toaster toastOptions={{ duration: 8000, classNames: { toast: "mine" } }} />,
    );
    toast("Queued");
    await waitFor(() => {
      expect(container.querySelector("[data-sonner-toast]")).not.toBeNull();
    });
    const toastClass = container.querySelector("[data-sonner-toast]")!.getAttribute("class")!;
    expect(toastClass).toContain("cn-toast");
    expect(toastClass).toContain("items-start!");
    expect(toastClass).toContain("mine");
    // A slot the caller did not name keeps ours.
    expect(container.querySelector("[data-title]")!.getAttribute("class")).toContain(
      "font-semibold!",
    );
  });

  it("keeps the toast's classes when toastOptions carries only options", async () => {
    const { container } = render(<Toaster toastOptions={{ duration: 8000 }} />);
    toast("Saved");
    await waitFor(() => {
      expect(container.querySelector("[data-sonner-toast]")).not.toBeNull();
    });
    expect(container.querySelector("[data-sonner-toast]")!.getAttribute("class")).toContain(
      "cn-toast",
    );
  });

  it("keeps the --normal-bg the status glyphs are cut from when the caller passes a style", async () => {
    const { container } = render(<Toaster style={{ width: 300 }} />);
    toast.success("Saved");
    await waitFor(() => {
      expect(container.querySelector("[data-sonner-toaster]")).not.toBeNull();
    });
    const toaster = container.querySelector<HTMLElement>("[data-sonner-toaster]")!;
    expect(toaster.style.width).toBe("300px");
    expect(toaster.style.getPropertyValue("--normal-bg")).not.toBe("");
  });

  it("lets a caller's style win a property it names", async () => {
    const { container } = render(<Toaster style={{ "--width": "320px" } as React.CSSProperties} />);
    toast("Saved");
    await waitFor(() => {
      expect(container.querySelector("[data-sonner-toaster]")).not.toBeNull();
    });
    const toaster = container.querySelector<HTMLElement>("[data-sonner-toaster]")!;
    expect(toaster.style.getPropertyValue("--width")).toBe("320px");
  });

  it("keeps the status marks when the caller replaces one icon, and the toaster's own classes", async () => {
    const { container } = render(
      <Toaster className="mine" icons={{ info: <span data-testid="custom-info" /> }} />,
    );
    toast.success("Saved");
    toast.info("Queued");
    await waitFor(() => {
      expect(container.querySelector('[data-type="info"]')).not.toBeNull();
    });
    expect(
      container.querySelector('[data-type="success"] [data-icon] svg')?.getAttribute("class"),
    ).toContain("text-success");
    expect(
      container.querySelector('[data-type="info"] [data-testid="custom-info"]'),
    ).not.toBeNull();
    const toasterClass = container.querySelector("[data-sonner-toaster]")!.getAttribute("class")!;
    expect(toasterClass).toContain("toaster");
    expect(toasterClass).toContain("mine");
  });
});
