// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Stepper } from "@sharadox/interface-web-library/stepper";

afterEach(cleanup);

const STEPS = [
  { key: "quoted", label: "Quoted", description: "On 3 March" },
  { key: "accepted", label: "Accepted" },
  { key: "in-progress", label: "In Progress" },
  { key: "delivered", label: "Delivered" },
];

test("an ordered list: finished steps checked, the current one marked, the upcoming ones soft", () => {
  const { container } = render(<Stepper label="Job Progress" steps={STEPS} current="in-progress" />);
  const list = screen.getByRole("list", { name: "Job Progress" });
  expect(list.tagName).toBe("OL");
  const items = screen.getAllByRole("listitem");
  expect(items.map((item) => item.dataset.state)).toEqual(["finished", "finished", "current", "upcoming"]);
  expect(items[2]!.getAttribute("aria-current")).toBe("step");
  expect(items[0]!.getAttribute("aria-current")).toBeNull();
  expect(items[0]!.querySelector("svg")).toBeTruthy();
  expect(items[3]!.querySelector("[data-part=marker]")!.textContent).toBe("4");
  expect(screen.getByText("On 3 March")).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  expect((container.firstElementChild as HTMLElement).dataset.orientation).toBe("horizontal");
});

test("the current step by its index, vertical when asked, finished steps as buttons when they can be opened", () => {
  const select = vi.fn();
  const { container } = render(
    <Stepper label="Steps" steps={STEPS} current={1} orientation="vertical" onStepSelect={select} className="mine" />,
  );
  const root = container.firstElementChild as HTMLElement;
  expect(root.dataset.orientation).toBe("vertical");
  expect(root.className).toContain("mine");
  const buttons = screen.getAllByRole("button");
  expect(buttons).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /Quoted/ }));
  expect(select).toHaveBeenCalledWith("quoted", 0);
});

test("an unknown current step: every step upcoming", () => {
  render(<Stepper label="Steps" steps={STEPS} current="nothing" />);
  expect(screen.getAllByRole("listitem").every((item) => item.dataset.state === "upcoming")).toBe(true);
});
