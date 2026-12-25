// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { SideMenu } from "@sharadox/interface-web-library/side-menu";
import type { SideMenuGroup } from "@sharadox/interface-web-library/side-menu/type";

afterEach(cleanup);
beforeEach(() => localStorage.clear());

const WORDS = { collapse: "Collapse the Menu", expand: "Expand the Menu" };
const GROUPS: SideMenuGroup[] = [
  {
    key: "work",
    label: "Work",
    items: [
      { key: "feed", label: "Feed", href: "/en/feed", icon: "bell", current: true },
      { key: "job", label: "Jobs", href: "/en/job", icon: "wrench", count: 4 },
    ],
  },
  { key: "empty", label: "Nothing", items: [] },
  { key: "money", label: "Money", items: [{ key: "finance", label: "Finance", href: "/en/finance", icon: "euro" }] },
];

test("a navigation of grouped links, each group named, the current one marked; empty groups are left out", () => {
  render(<SideMenu label="Areas" groups={GROUPS} words={WORDS} top={<span>Search</span>} className="mine" />);
  const nav = screen.getByRole("navigation", { name: "Areas" });
  expect(nav.closest(".mine")).toBeTruthy();
  expect(screen.getByText("Search")).toBeTruthy();
  expect(screen.getByRole("list", { name: "Work" })).toBeTruthy();
  expect(screen.getByRole("list", { name: "Money" })).toBeTruthy();
  expect(screen.queryByRole("list", { name: "Nothing" })).toBeNull();
  expect(screen.queryByText("Nothing")).toBeNull();
  const feed = screen.getByRole("link", { name: "Feed" });
  expect(feed.getAttribute("href")).toBe("/en/feed");
  expect(feed.getAttribute("aria-current")).toBe("page");
  expect(screen.getByRole("link", { name: "Jobs 4" }).getAttribute("aria-current")).toBeNull();
});

test("nothing at all when no group has a link (never an empty bar or a line)", () => {
  const { container } = render(
    <SideMenu label="Areas" groups={[{ key: "empty", label: "Nothing", items: [] }]} words={WORDS} />,
  );
  expect(container.innerHTML).toBe("");
});

test("collapses to its icons, each with its tip, and remembers the choice", () => {
  const changed = vi.fn();
  const { unmount } = render(
    <SideMenu label="Areas" groups={GROUPS} words={WORDS} memory="test-menu" onCollapsedChange={changed} />,
  );
  const nav = screen.getByRole("navigation", { name: "Areas" });
  expect(nav.closest("[data-collapsed]")).toBeNull();
  const toggle = screen.getByRole("button", { name: "Collapse the Menu" });
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(toggle);
  expect(changed).toHaveBeenLastCalledWith(true);
  expect(nav.closest("[data-collapsed]")).toBeTruthy();
  expect(localStorage.getItem("test-menu")).toBe("collapsed");
  const expand = screen.getByRole("button", { name: "Expand the Menu" });
  expect(expand.getAttribute("aria-expanded")).toBe("false");
  // Collapsed, each link keeps its name and shows it as a tip.
  const jobs = screen.getByRole("link", { name: "Jobs 4" });
  expect(jobs.getAttribute("data-tip")).toBe("Jobs");
  unmount();
  render(<SideMenu label="Areas" groups={GROUPS} words={WORDS} memory="test-menu" />);
  expect(screen.getByRole("navigation", { name: "Areas" }).closest("[data-collapsed]")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Expand the Menu" }));
  expect(localStorage.getItem("test-menu")).toBe("expanded");
  expect(screen.getByRole("navigation", { name: "Areas" }).closest("[data-collapsed]")).toBeNull();
});

test("hears other tabs change the remembered choice, and works without memory", () => {
  render(<SideMenu label="Areas" groups={GROUPS} words={WORDS} memory="test-menu" />);
  act(() => {
    localStorage.setItem("test-menu", "collapsed");
    window.dispatchEvent(new StorageEvent("storage", { key: "test-menu" }));
  });
  expect(screen.getByRole("button", { name: "Expand the Menu" })).toBeTruthy();
  cleanup();
  localStorage.clear();
  render(<SideMenu label="Areas" groups={GROUPS} words={WORDS} defaultCollapsed />);
  fireEvent.click(screen.getByRole("button", { name: "Expand the Menu" }));
  expect(screen.getByRole("button", { name: "Collapse the Menu" })).toBeTruthy();
  expect(localStorage.length).toBe(0);
});

test("the full look (a phone's menu): no collapse button, and a tap on a link is heard", () => {
  const navigated = vi.fn();
  render(<SideMenu label="Areas" groups={GROUPS} words={WORDS} look="full" onNavigate={navigated} />);
  expect(screen.queryByRole("button", { name: "Collapse the Menu" })).toBeNull();
  fireEvent.click(screen.getByRole("link", { name: "Feed" }));
  expect(navigated).toHaveBeenCalledTimes(1);
});

test("on the server, nothing is remembered yet: it draws unfolded (or as it starts)", async () => {
  const { renderToString } = await import("react-dom/server");
  localStorage.setItem("test-menu", "collapsed");
  expect(renderToString(<SideMenu label="Areas" groups={GROUPS} words={WORDS} memory="test-menu" />)).not.toContain(
    "data-collapsed",
  );
});
