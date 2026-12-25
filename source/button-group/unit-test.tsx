// @vitest-environment happy-dom
import { useState } from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Button } from "@sharadox/interface-web-library/button";
import { ButtonGroup } from "@sharadox/interface-web-library/button-group";

/** The resize observers made and what each watches, to call by hand. */
let observers: { callback: () => void; watched: Element[]; disconnect: () => void }[] = [];
/** Frames asked for, to run by hand. */
let frames: FrameRequestCallback[] = [];

beforeEach(() => {
  observers = [];
  frames = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      watched: Element[] = [];
      disconnect = vi.fn();
      callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
        observers.push(this);
      }
      observe(element: Element) {
        this.watched.push(element);
      }
    },
  );
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => frames.push(callback));
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const runFrames = () =>
  act(() => {
    frames.splice(0).forEach((frame) => frame(0));
  });

/** The group's room against what it holds with words (`wide`) or icons only (`narrow`). */
function widths(element: Element, room: number, wide: number, narrow: number) {
  Object.defineProperty(element, "clientWidth", { value: room, configurable: true });
  Object.defineProperty(element, "scrollWidth", {
    get: () => (element.getAttribute("data-fit") === "icon" ? narrow : wide),
    configurable: true,
  });
}

function Warehouse() {
  return (
    <ButtonGroup className="extra" aria-label="Showroom">
      <Button look="secondary" icon="chevron-down">
        Show Locations
      </Button>
      <Button look="secondary" icon="qr-code" href="/label" arrow={false}>
        Print Labels
      </Button>
      <Button look="plain">Cancel</Button>
    </ButtonGroup>
  );
}

test("a group of buttons, one row (or rows with `wrap`), its words kept while they fit", () => {
  const { rerender } = render(<Warehouse />);
  const group = screen.getByRole("group", { name: "Showroom" });
  expect(group.className).toContain("extra");
  expect(group.hasAttribute("data-button-group")).toBe(true);
  expect(group.hasAttribute("data-wrap")).toBe(false);
  widths(group, 400, 380, 120);
  runFrames();
  expect(group.hasAttribute("data-fit")).toBe(false);
  rerender(
    <ButtonGroup wrap>
      <Button>Save</Button>
    </ButtonGroup>,
  );
  expect(document.querySelector("[data-button-group]")!.hasAttribute("data-wrap")).toBe(true);
});

test("too narrow, the buttons with an icon show only it, their words still their names, and a tip says them on hover and focus", () => {
  render(<Warehouse />);
  const group = screen.getByRole("group", { name: "Showroom" });
  // Watches itself and its container, and the window's size.
  expect(observers[0]!.watched).toEqual([group, group.parentElement]);
  widths(group, 326, 380, 120);
  act(() => observers[0]!.callback());
  runFrames();
  expect(group.getAttribute("data-fit")).toBe("icon");
  const show = screen.getByRole("button", { name: "Show Locations" });
  const print = screen.getByRole("link", { name: "Print Labels" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  show.getBoundingClientRect = () => ({ left: 100, right: 144, top: 50, bottom: 94, width: 44, height: 44 }) as DOMRect;
  group.getBoundingClientRect = () =>
    ({ left: 20, right: 346, top: 40, bottom: 104, width: 326, height: 64 }) as DOMRect;
  fireEvent.pointerOver(show.querySelector("svg")!);
  const tip = screen.getByRole("tooltip");
  expect(tip.textContent).toBe("Show Locations");
  expect(tip.style.left).toBe("102px");
  expect(tip.style.top).toBe("2px");
  fireEvent.pointerOut(show);
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.focus(print);
  expect(screen.getByRole("tooltip").textContent).toBe("Print Labels");
  fireEvent.keyDown(print, { key: "Enter" });
  expect(screen.getByRole("tooltip")).toBeTruthy();
  fireEvent.keyDown(print, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.focus(print);
  fireEvent.blur(print);
  expect(screen.queryByRole("tooltip")).toBeNull();
  // A button keeping its words (no icon) needs no tip, nor does the space between buttons.
  fireEvent.pointerOver(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.pointerOver(group);
  expect(screen.queryByRole("tooltip")).toBeNull();
});

test("with its words shown, no tip; the window's resize fits it again; gone, it stops watching", () => {
  const { unmount } = render(<Warehouse />);
  const group = screen.getByRole("group", { name: "Showroom" });
  widths(group, 400, 380, 120);
  runFrames();
  fireEvent.pointerOver(screen.getByRole("button", { name: "Show Locations" }));
  expect(screen.queryByRole("tooltip")).toBeNull();
  widths(group, 300, 380, 120);
  act(() => void window.dispatchEvent(new Event("resize")));
  runFrames();
  expect(group.getAttribute("data-fit")).toBe("icon");
  const remove = vi.spyOn(window, "removeEventListener");
  unmount();
  expect(observers[0]!.disconnect).toHaveBeenCalled();
  expect(remove).toHaveBeenCalledWith("resize", expect.any(Function));
});

function Toggle() {
  const [open, setOpen] = useState(false);
  return (
    <ButtonGroup aria-label="Showroom">
      <Button look="secondary" icon="chevron-down" onClick={() => setOpen(!open)}>
        {open ? "Hide Locations" : "Show Locations"}
      </Button>
    </ButtonGroup>
  );
}

test("an open tip follows its button's words when they change, as the accessible name does", async () => {
  render(<Toggle />);
  const group = screen.getByRole("group", { name: "Showroom" });
  widths(group, 40, 380, 44);
  runFrames();
  const button = screen.getByRole("button", { name: "Show Locations" });
  fireEvent.pointerOver(button);
  expect(screen.getByRole("tooltip").textContent).toBe("Show Locations");
  fireEvent.click(button);
  expect(screen.getByRole("button", { name: "Hide Locations" })).toBe(button);
  await waitFor(() => expect(screen.getByRole("tooltip").textContent).toBe("Hide Locations"));
  // Closed, it stops following.
  fireEvent.pointerOut(button);
  fireEvent.click(button);
  await act(async () => {});
  expect(screen.queryByRole("tooltip")).toBeNull();
});
