// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { EmptyState } from "@sharadox/interface-web-library/empty-state";

afterEach(cleanup);

test("an icon, a heading, what to do and an action, where a list has nothing yet", () => {
  const { container } = render(
    <EmptyState
      icon="package"
      title="No Supplier Orders"
      description="Orders appear here once a job needs material."
      action={<button>Add Order</button>}
      className="mine"
    />,
  );
  expect(screen.getByRole("heading", { name: "No Supplier Orders" }).tagName).toBe("H3");
  expect(screen.getByText("Orders appear here once a job needs material.")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Add Order" })).toBeTruthy();
  const root = container.firstElementChild as HTMLElement;
  expect(root.className).toContain("mine");
  expect(root.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
});

test("only a heading, at the level the page needs, and compact", () => {
  const { container } = render(<EmptyState title="Nothing Here" headingLevel={2} compact />);
  expect(screen.getByRole("heading", { name: "Nothing Here" }).tagName).toBe("H2");
  expect(container.querySelector("svg")).toBeNull();
  expect((container.firstElementChild as HTMLElement).className).toContain("compact");
});
