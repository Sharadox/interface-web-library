// @vitest-environment happy-dom
import { act, cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useScrollFade } from "@sharadox/interface-web-library/scroll-fade";

/** The resize observers made, to call by hand. */
let observed: (() => void)[] = [];

beforeEach(() => {
  observed = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        observed.push(callback);
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Row() {
  const row = useRef<HTMLDivElement>(null);
  useScrollFade(row);
  return (
    <div ref={row} data-testid="row">
      Items Supplier Orders Arrivals Warehouses
    </div>
  );
}

/** Sizes the row: its width, what it holds, and how far it is scrolled. */
function size(row: HTMLElement, clientWidth: number, scrollWidth: number, scrollLeft = 0) {
  Object.defineProperty(row, "clientWidth", { value: clientWidth, configurable: true });
  Object.defineProperty(row, "scrollWidth", { value: scrollWidth, configurable: true });
  Object.defineProperty(row, "scrollLeft", { value: scrollLeft, configurable: true, writable: true });
}

test("a row holding everything in view has no fade; one with more past an edge fades that edge, both in the middle", () => {
  const { getByTestId } = render(<Row />);
  const row = getByTestId("row");
  expect(row.style.maskImage).toBe("");
  // More past the end, at the start.
  size(row, 358, 493, 0);
  act(() => observed.forEach((callback) => callback()));
  expect(row.style.maskImage).toBe("linear-gradient(to right, #000 calc(100% - 32px), transparent)");
  // Scrolled to the middle: both edges.
  size(row, 358, 493, 60);
  act(() => void row.dispatchEvent(new Event("scroll")));
  expect(row.style.maskImage).toBe(
    "linear-gradient(to right, transparent, #000 32px, #000 calc(100% - 32px), transparent)",
  );
  // At the end: only the start.
  size(row, 358, 493, 135);
  act(() => void row.dispatchEvent(new Event("scroll")));
  expect(row.style.maskImage).toBe("linear-gradient(to right, transparent, #000 32px)");
  // Everything fits again.
  size(row, 500, 493, 0);
  act(() => observed.forEach((callback) => callback()));
  expect(row.style.maskImage).toBe("");
});

test("right to left, the start is on the right (scrolled the other way, as browsers count it)", () => {
  const { getByTestId } = render(
    <div dir="rtl" style={{ direction: "rtl" }}>
      <Row />
    </div>,
  );
  const row = getByTestId("row");
  row.style.direction = "rtl";
  size(row, 358, 493, -60);
  act(() => void row.dispatchEvent(new Event("scroll")));
  expect(row.style.maskImage).toBe(
    "linear-gradient(to left, transparent, #000 32px, #000 calc(100% - 32px), transparent)",
  );
});

test("stops listening once gone", () => {
  const { getByTestId, unmount } = render(<Row />);
  const row = getByTestId("row");
  const remove = vi.spyOn(row, "removeEventListener");
  unmount();
  expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
});
