// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ProgressBar } from "@sharadox/interface-web-library/progress-bar";

afterEach(cleanup);

test("a labelled progress bar: its value read aloud in words, its fill as wide as the share done", () => {
  render(<ProgressBar label="Tasks Done" value={3} max={4} valueText="3 of 4" />);
  const bar = screen.getByRole("progressbar", { name: "Tasks Done" });
  expect(bar.getAttribute("aria-valuenow")).toBe("3");
  expect(bar.getAttribute("aria-valuemin")).toBe("0");
  expect(bar.getAttribute("aria-valuemax")).toBe("4");
  expect(bar.getAttribute("aria-valuetext")).toBe("3 of 4");
  expect(screen.getByText("3 of 4")).toBeTruthy();
  const fill = bar.querySelector<HTMLElement>("[data-part=fill]")!;
  expect(fill.style.getPropertyValue("--progress")).toBe("75%");
});

test("a percentage by default, kept between 0 and the maximum; the label can be hidden; a tone", () => {
  const { container } = render(<ProgressBar label="Paid" value={150} tone="success" hideLabel className="mine" />);
  const bar = screen.getByRole("progressbar", { name: "Paid" });
  expect(bar.getAttribute("aria-valuetext")).toBe("100%");
  expect(bar.querySelector<HTMLElement>("[data-part=fill]")!.style.getPropertyValue("--progress")).toBe("100%");
  const root = container.firstElementChild as HTMLElement;
  expect(root.className).toContain("mine");
  expect(root.dataset.tone).toBe("success");
  expect(screen.getByText("Paid").className).toContain("hidden");
  cleanup();
  render(<ProgressBar label="Nothing" value={-2} max={0} />);
  expect(screen.getByRole("progressbar").getAttribute("aria-valuetext")).toBe("0%");
});

test("without a value it is busy: the fill slides, no number is read", () => {
  render(<ProgressBar label="Uploading" />);
  const bar = screen.getByRole("progressbar", { name: "Uploading" });
  expect(bar.getAttribute("aria-valuenow")).toBeNull();
  expect(bar.getAttribute("aria-busy")).toBe("true");
  expect(bar.querySelector("[data-part=fill]")!.className).toContain("indeterminate");
});
