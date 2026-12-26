// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { Tabs } from "@sharadox/interface-web-library/tabs";

afterEach(cleanup);

const TABS = [
  { value: "items", label: "Items", count: 3, panel: <p>The Items</p> },
  { value: "tasks", label: "Tasks", badge: <span>New</span>, panel: <p>The Tasks</p> },
  { value: "files", label: "Files", panel: <p>The Files</p> },
];

test("ARIA tabs: the chosen tab's panel, the others not mounted; a click chooses", () => {
  const change = vi.fn();
  render(<Tabs label="Job" tabs={TABS} onChange={change} />);
  const list = screen.getByRole("tablist", { name: "Job" });
  expect(list).toBeTruthy();
  const items = screen.getByRole("tab", { name: "Items 3" });
  expect(items.getAttribute("aria-selected")).toBe("true");
  expect(items.tabIndex).toBe(0);
  expect(screen.getByRole("tab", { name: "Tasks New" }).tabIndex).toBe(-1);
  const panel = screen.getByRole("tabpanel");
  expect(panel.getAttribute("aria-labelledby")).toBe(items.id);
  expect(items.getAttribute("aria-controls")).toBe(panel.id);
  expect(panel.textContent).toBe("The Items");
  expect(screen.queryByText("The Tasks")).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Files" }));
  expect(change).toHaveBeenCalledWith("files");
  expect(screen.getByRole("tabpanel").textContent).toBe("The Files");
});

test("the keyboard moves and chooses at once: arrows (wrapping), Home and End", () => {
  render(<Tabs label="Job" tabs={TABS} defaultValue="tasks" />);
  const tab = (name: string) => screen.getByRole("tab", { name: new RegExp(`^${name}`) });
  expect(tab("Tasks").getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(tab("Tasks"), { key: "ArrowRight" });
  expect(tab("Files").getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(tab("Files"));
  fireEvent.keyDown(tab("Files"), { key: "ArrowRight" });
  expect(tab("Items").getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(tab("Items"), { key: "ArrowLeft" });
  expect(tab("Files").getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(tab("Files"), { key: "Home" });
  expect(tab("Items").getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(tab("Items"), { key: "End" });
  expect(tab("Files").getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(tab("Files"), { key: "a" });
  expect(tab("Files").getAttribute("aria-selected")).toBe("true");
});

test("kept mounted, every panel stays, the others hidden; controlled, the parent decides", () => {
  function Controlled() {
    const [value, setValue] = useState("tasks");
    return <Tabs label="Job" tabs={TABS} value={value} onChange={setValue} keepMounted className="mine" />;
  }
  const { container } = render(<Controlled />);
  expect((container.firstElementChild as HTMLElement).className).toContain("mine");
  const panels = screen.getAllByRole("tabpanel", { hidden: true });
  expect(panels).toHaveLength(3);
  expect(panels.filter((panel) => !panel.hidden).map((panel) => panel.textContent)).toEqual(["The Tasks"]);
  fireEvent.click(screen.getByRole("tab", { name: "Items 3" }));
  expect(
    screen
      .getAllByRole("tabpanel", { hidden: true })
      .filter((panel) => !panel.hidden)
      .map((panel) => panel.textContent),
  ).toEqual(["The Items"]);
});

test("as links: a navigation marking the current one, no panels", () => {
  render(
    <Tabs
      label="Areas"
      value="job"
      tabs={[
        { value: "feed", label: "Feed", href: "/en/feed" },
        { value: "job", label: "Jobs", href: "/en/job", count: 12 },
      ]}
    />,
  );
  const navigation = screen.getByRole("navigation", { name: "Areas" });
  expect(navigation).toBeTruthy();
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(screen.queryByRole("tabpanel")).toBeNull();
  const jobs = screen.getByRole("link", { name: "Jobs 12" });
  expect(jobs.getAttribute("aria-current")).toBe("page");
  expect(jobs.getAttribute("href")).toBe("/en/job");
  expect(screen.getByRole("link", { name: "Feed" }).getAttribute("aria-current")).toBeNull();
});

test("the indicator follows the chosen tab", () => {
  const { container } = render(<Tabs label="Job" tabs={TABS} />);
  const indicator = container.querySelector<HTMLElement>("[data-part=indicator]")!;
  expect(indicator.style.getPropertyValue("--tab-left")).toBe("0px");
  expect(indicator.style.getPropertyValue("--tab-width")).toBe("0px");
});

test("on a narrow screen its row of tabs fades at the edge with more tabs past it, instead of a hard cut", () => {
  render(<Tabs label="Orders" tabs={TABS} />);
  const row = screen.getByRole("tablist", { name: "Orders" });
  Object.defineProperty(row, "clientWidth", { value: 358, configurable: true });
  Object.defineProperty(row, "scrollWidth", { value: 420, configurable: true });
  fireEvent.scroll(row);
  expect(row.style.maskImage).toBe("linear-gradient(to right, #000 calc(100% - 32px), transparent)");
});
