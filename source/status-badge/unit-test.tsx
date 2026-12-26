// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { StatusBadge } from "@sharadox/interface-web-library/status-badge";

afterEach(cleanup);

test("a state in words, its tone as a class and a dot (or an icon) drawn before it", () => {
  const { container } = render(<StatusBadge tone="success">Paid</StatusBadge>);
  const badge = container.firstElementChild as HTMLElement;
  expect(badge.textContent).toBe("Paid");
  expect(badge.className).toContain("success");
  expect(badge.dataset.tone).toBe("success");
  expect(badge.querySelector("[data-part=dot]")).toBeTruthy();
  cleanup();
  render(
    <StatusBadge tone="warning" icon="clock" className="mine" title="Since Monday">
      Waiting for Material
    </StatusBadge>,
  );
  const waiting = screen.getByText("Waiting for Material").closest("[data-tone]") as HTMLElement;
  expect(waiting.dataset.tone).toBe("warning");
  expect(waiting.className).toContain("mine");
  expect(waiting.title).toBe("Since Monday");
  expect(waiting.querySelector("svg")).toBeTruthy();
  expect(waiting.querySelector("[data-part=dot]")).toBeNull();
});

test("neutral by default", () => {
  const { container } = render(<StatusBadge>Draft</StatusBadge>);
  expect((container.firstElementChild as HTMLElement).dataset.tone).toBe("neutral");
});

test("info, planned and progress tell apart states that are all on their way (accepted, booked, in progress)", () => {
  for (const tone of ["info", "planned", "progress"] as const) {
    const { container } = render(<StatusBadge tone={tone}>{tone}</StatusBadge>);
    expect((container.firstElementChild as HTMLElement).className).toContain(tone);
    cleanup();
  }
});
