import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Skeleton } from "../../src/components/skeleton";

describe("Skeleton", () => {
  it("is a placeholder, not content: it has no role and no text a screen reader would read", () => {
    render(<Skeleton data-testid="line" />);
    const skeleton = screen.getByTestId("line");
    expect(skeleton.tagName).toBe("DIV");
    expect(skeleton.getAttribute("data-slot")).toBe("skeleton");
    expect(skeleton.textContent).toBe("");
    expect(skeleton.hasAttribute("role")).toBe(false);
  });

  it("lets the surrounding region say that it is loading", () => {
    render(
      <section aria-busy="true" aria-label="Robots">
        <Skeleton />
      </section>,
    );
    expect(screen.getByRole("region", { name: "Robots" }).getAttribute("aria-busy")).toBe("true");
  });

  it("passes native props through, and the caller's className replaces the default radius", () => {
    render(<Skeleton data-testid="avatar" aria-hidden className="size-10 rounded-full" />);
    const skeleton = screen.getByTestId("avatar");
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    expect(skeleton.className).toContain("rounded-full");
    expect(skeleton.className).not.toContain("rounded-control");
  });
});
