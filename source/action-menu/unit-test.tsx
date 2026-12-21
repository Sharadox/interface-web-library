// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ActionMenu } from "@sharadox/interface-web-library/action-menu";

afterEach(cleanup);

const open = vi.fn();
const remove = vi.fn();
const ITEMS = [
  { key: "open", label: "Open", icon: "chevron-right" as const, onSelect: open },
  { key: "copy", label: "Copy Number", disabled: true, onSelect: () => {} },
  { key: "delete", label: "Delete", icon: "trash" as const, tone: "danger" as const, onSelect: remove },
];

test("a More button opening a menu; a click on an item does it and closes the menu", () => {
  render(<ActionMenu label="More for Job 12" items={ITEMS} className="mine" />);
  const button = screen.getByRole("button", { name: "More for Job 12" });
  expect(button.closest(".mine")).toBeTruthy();
  expect(button.getAttribute("aria-haspopup")).toBe("menu");
  expect(button.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(button);
  const menu = screen.getByRole("menu", { name: "More for Job 12" });
  expect(button.getAttribute("aria-controls")).toBe(menu.id);
  expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "Open" }));
  expect(screen.getByRole("menuitem", { name: "Copy Number" }).getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(screen.getByRole("menuitem", { name: "Copy Number" }));
  expect(screen.getByRole("menu")).toBeTruthy();
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(button);
  fireEvent.click(button);
  fireEvent.click(button);
  expect(screen.queryByRole("menu")).toBeNull();
});

test("the keyboard: arrows skip what is disabled and wrap, Home and End, Enter does it, Escape and Tab close", () => {
  render(<ActionMenu label="More" items={ITEMS} />);
  const button = screen.getByRole("button", { name: "More" });
  fireEvent.keyDown(button, { key: "ArrowDown" });
  const item = (name: string) => screen.getByRole("menuitem", { name });
  expect(document.activeElement).toBe(item("Open"));
  fireEvent.keyDown(item("Open"), { key: "ArrowDown" });
  expect(document.activeElement).toBe(item("Delete"));
  fireEvent.keyDown(item("Delete"), { key: "ArrowDown" });
  expect(document.activeElement).toBe(item("Open"));
  fireEvent.keyDown(item("Open"), { key: "ArrowUp" });
  expect(document.activeElement).toBe(item("Delete"));
  fireEvent.keyDown(item("Delete"), { key: "Home" });
  expect(document.activeElement).toBe(item("Open"));
  fireEvent.keyDown(item("Open"), { key: "End" });
  expect(document.activeElement).toBe(item("Delete"));
  fireEvent.keyDown(item("Delete"), { key: "x" });
  fireEvent.keyDown(item("Delete"), { key: "Escape" });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(button);
  fireEvent.keyDown(button, { key: "ArrowUp" });
  expect(document.activeElement).toBe(item("Delete"));
  fireEvent.keyDown(item("Delete"), { key: "Tab" });
  expect(screen.queryByRole("menu")).toBeNull();
  fireEvent.keyDown(button, { key: "Enter" });
  fireEvent.keyDown(item("Open"), { key: "Enter" });
  expect(open).toHaveBeenCalledTimes(1);
  fireEvent.keyDown(button, { key: "a" });
  expect(screen.queryByRole("menu")).toBeNull();
});

test("a click outside closes it", () => {
  render(
    <div>
      <p>Outside</p>
      <ActionMenu label="More" items={ITEMS} />
    </div>,
  );
  fireEvent.click(screen.getByRole("button", { name: "More" }));
  fireEvent.pointerDown(screen.getByRole("menu"));
  expect(screen.getByRole("menu")).toBeTruthy();
  fireEvent.pointerDown(screen.getByText("Outside"));
  expect(screen.queryByRole("menu")).toBeNull();
});
