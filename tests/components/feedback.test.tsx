/**
 * The small status components — Badge, Alert, Spinner, ErrorMessage — on the parts of their
 * contract a screen would lose and that `components.test.tsx` and `kit.test.tsx` do not hold.
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Alert, AlertTitle } from "../../src/components/alert";
import { Badge } from "../../src/components/badge";
import { ErrorMessage } from "../../src/components/error";
import { Spinner } from "../../src/components/spinner";

describe("Badge", () => {
  it.each(["default", "secondary", "outline", "ghost", "link", "count"] as const)(
    "renders the %s variant as the same text, announced the same, with its variant in data",
    (variant) => {
      render(<Badge variant={variant}>Beta</Badge>);
      const badge = screen.getByText("Beta");
      expect(badge.tagName).toBe("SPAN");
      expect(badge.getAttribute("data-variant")).toBe(variant);
      expect(badge.hasAttribute("role")).toBe(false);
    },
  );

  it("is the default variant when none is given", () => {
    render(<Badge>New</Badge>);
    expect(screen.getByText("New").getAttribute("data-variant")).toBe("default");
  });

  it("renders the child element with asChild, so a badge can be a real link", () => {
    render(
      <Badge asChild variant="outline">
        <a href="/changelog">What's new</a>
      </Badge>,
    );
    const link = screen.getByRole("link", { name: "What's new" });
    expect(link.tagName).toBe("A");
    expect(link.getAttribute("href")).toBe("/changelog");
    expect(link.getAttribute("data-slot")).toBe("badge");
    expect(link.getAttribute("data-variant")).toBe("outline");
    // The span is gone: asChild replaces it rather than wrapping the link in one.
    expect(link.parentElement?.querySelector("span")).toBeNull();
  });

  it("keeps the child's own accessible name on an asChild link", () => {
    render(
      <Badge asChild>
        <a href="/x" aria-label="Open release notes">
          v2
        </a>
      </Badge>,
    );
    expect(screen.getByRole("link", { name: "Open release notes" })).toBeTruthy();
  });
});

describe("Alert role", () => {
  it("announces an alert with no variant as an alert", () => {
    render(
      <Alert>
        <AlertTitle>Heads up</AlertTitle>
      </Alert>,
    );
    expect(screen.getByRole("alert").textContent).toContain("Heads up");
    expect(screen.getByRole("alert").getAttribute("data-slot")).toBe("alert");
  });

  it("says the same for the explicit default variant", () => {
    render(<Alert variant="default">Heads up</Alert>);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("lets the caller replace the role when the message is not urgent", () => {
    render(<Alert role="status">Saved</Alert>);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Saved");
  });
});

describe("Spinner label", () => {
  it("is named Loading unless the caller says what is loading", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });

  it("takes the caller's aria-label in place of Loading", () => {
    render(<Spinner aria-label="Saving changes" />);
    expect(screen.getByRole("status", { name: "Saving changes" })).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Loading" })).toBeNull();
  });
});

describe("ErrorMessage size and content", () => {
  it.each(["sm", "default", "lg"] as const)("states its %s size in data", (size) => {
    render(<ErrorMessage size={size}>Too long.</ErrorMessage>);
    const message = screen.getByRole("alert");
    expect(message.getAttribute("data-size")).toBe(size);
    // The size changes the type, never what is read out.
    expect(message.textContent).toBe("Error: Too long.");
  });

  it("is the default size when none is given", () => {
    render(<ErrorMessage>Too long.</ErrorMessage>);
    expect(screen.getByRole("alert").getAttribute("data-size")).toBe("default");
  });

  it("shows its children and not the error when it is given both", () => {
    render(<ErrorMessage error="From the prop.">From the children.</ErrorMessage>);
    const message = screen.getByRole("alert");
    expect(message.textContent).toBe("Error: From the children.");
    expect(message.textContent).not.toContain("From the prop.");
  });

  it("drops the error's follow-up link too, when the children win", () => {
    render(
      <ErrorMessage error={{ message: "Failed.", action: "Retry", link: "/retry" }}>
        Custom text.
      </ErrorMessage>,
    );
    expect(screen.getByRole("alert").textContent).toBe("Error: Custom text.");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("falls back to the error when the children are absent", () => {
    render(<ErrorMessage error="From the prop." />);
    expect(screen.getByRole("alert").textContent).toBe("Error: From the prop.");
  });
});
