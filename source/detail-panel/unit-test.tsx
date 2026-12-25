// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { DetailPanel } from "@sharadox/interface-web-library/detail-panel";

afterEach(cleanup);
beforeEach(() => window.history.replaceState(null, "", "/en/job/1"));

const TABS = [
  { value: "overview", label: "Overview", panel: <p>The summary</p> },
  { value: "tasks", label: "Tasks", count: 3, panel: <p>The tasks</p> },
  { value: "money", label: "Money", panel: <p>The money</p> },
];

test("the thing's heading, its state and line, the primary actions, More with the rest, and its tabs", () => {
  const remove = vi.fn();
  render(
    <DetailPanel
      eyebrow="Job"
      title="2026/1"
      description="One piece of work for a client, from the quotation to the delivery."
      status={<span>In Progress</span>}
      meta={<span>Ana Silva</span>}
      back={{ href: "/en/job", label: "Jobs" }}
      actions={<button type="button">Send Quotation</button>}
      more={{ label: "More for Job 2026/1", items: [{ key: "delete", label: "Delete", onSelect: remove }] }}
      tabsLabel="Job 2026/1"
      tabs={TABS}
      className="mine"
    />,
  );
  const heading = screen.getByRole("heading", { level: 1, name: "Job 2026/1" });
  expect(heading.closest(".mine")).toBeTruthy();
  // The actions are a button group: their words never wrap; too narrow, the buttons show only their icons.
  const actions = screen.getByRole("button", { name: "Send Quotation" }).parentElement!;
  expect(actions.hasAttribute("data-button-group")).toBe(true);
  expect(actions.hasAttribute("data-wrap")).toBe(true);
  expect(screen.getByText("One piece of work for a client, from the quotation to the delivery.")).toBeTruthy();
  expect(screen.getByText("In Progress")).toBeTruthy();
  expect(screen.getByText("Ana Silva")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Jobs" }).getAttribute("href")).toBe("/en/job");
  expect(screen.getByRole("button", { name: "Send Quotation" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "More for Job 2026/1" }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("tablist", { name: "Job 2026/1" })).toBeTruthy();
  expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
  // Every panel stays drawn (hidden when not chosen), so what is open or typed in one stays.
  expect(screen.getByText("The money").closest("[role=tabpanel]")!.hasAttribute("hidden")).toBe(true);
});

test("the chosen tab is in the address (#tasks): it opens there, follows a link to another, and writes it back", () => {
  window.history.replaceState(null, "", "/en/job/1#tasks");
  const changed = vi.fn();
  render(<DetailPanel title="Job 2026/1" tabsLabel="Job" tabs={TABS} onChange={changed} />);
  expect(screen.getByRole("tab", { name: "Tasks 3" }).getAttribute("aria-selected")).toBe("true");
  fireEvent.click(screen.getByRole("tab", { name: "Money" }));
  expect(window.location.hash).toBe("#money");
  expect(changed).toHaveBeenLastCalledWith("money");
  act(() => {
    window.history.replaceState(null, "", "/en/job/1#overview");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
  // An address naming no tab changes nothing.
  act(() => {
    window.history.replaceState(null, "", "/en/job/1#elsewhere");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
  expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
});

test("without hash it leaves the address alone, and starts on defaultValue; nothing extra is drawn when not given", () => {
  render(<DetailPanel title="Job 2026/1" tabsLabel="Job" tabs={TABS} hash={false} defaultValue="money" />);
  expect(screen.getByRole("tab", { name: "Money" }).getAttribute("aria-selected")).toBe("true");
  fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
  expect(window.location.hash).toBe("");
  expect(screen.queryByRole("link")).toBeNull();
  expect(screen.queryByRole("button", { name: /More/ })).toBeNull();
  expect(screen.getByRole("heading", { level: 1, name: "Job 2026/1" })).toBeTruthy();
});
