// @vitest-environment happy-dom
import { beforeEach, expect, test } from "vitest";
import { fitButtons } from "@sharadox/interface-web-library/button-fit";

beforeEach(() => {
  document.body.innerHTML = "";
});

/** What an element holds against its room, while its buttons show their words (`wide`) or only their icons. */
function widths(element: Element, room: number, wide: number, narrow = wide) {
  Object.defineProperty(element, "clientWidth", { value: room, configurable: true });
  Object.defineProperty(element, "scrollWidth", {
    get: () => (element.closest("[data-fit='icon']") ? narrow : wide),
    configurable: true,
  });
}

function group(html: string) {
  document.body.innerHTML = `<div data-button-group="">${html}</div>`;
  return document.querySelector<HTMLElement>("[data-button-group]")!;
}

test("buttons whose words fit keep them", () => {
  const row = group(`<button data-button-icon=""><span data-button-label="">Show Locations</span></button>`);
  widths(row, 326, 300);
  widths(row.querySelector("button")!, 170, 170);
  expect(fitButtons(row)).toBe(false);
  expect(row.hasAttribute("data-fit")).toBe(false);
});

test("a row too narrow for the buttons' words shows only their icons; wide enough again, their words come back", () => {
  const row = group(
    `<button data-button-icon=""><span data-button-label="">Show Locations</span></button><a href="/label" data-button-icon=""><span data-button-label="">Print Labels</span></a>`,
  );
  widths(row, 326, 380, 120);
  expect(fitButtons(row)).toBe(true);
  expect(row.getAttribute("data-fit")).toBe("icon");
  widths(row, 420, 380, 120);
  expect(fitButtons(row)).toBe(false);
  expect(row.hasAttribute("data-fit")).toBe(false);
});

test("one button whose own words are cut (alone on its row) turns the row icon-only too", () => {
  const row = group(`<button data-button-icon=""><span data-button-label="">Delete Everything Now</span></button>`);
  widths(row, 300, 300);
  widths(row.querySelector("[data-button-label]")!, 240, 280, 1);
  expect(fitButtons(row)).toBe(true);
  expect(row.getAttribute("data-fit")).toBe("icon");
});

test("a button wider inside than its room only because of a decoration (a hover glint) is not cut: its words are measured", () => {
  const row = group(`<button data-button-icon=""><span data-button-label="">Waiting for Your Device…</span></button>`);
  widths(row, 326, 220);
  // The glint, moved past the button's end while the pointer is on it, raises the button's own scroll width.
  widths(row.querySelector("button")!, 194, 415);
  widths(row.querySelector("[data-button-label]")!, 150, 150);
  expect(fitButtons(row)).toBe(false);
  expect(row.hasAttribute("data-fit")).toBe(false);
});

test("a button or link without words of its own (`data-button-label`) is measured whole", () => {
  const row = group(`<a href="/more" data-button-icon="">More</a>`);
  widths(row, 300, 300);
  widths(row.querySelector("a")!, 40, 80, 40);
  expect(fitButtons(row)).toBe(true);
  expect(row.getAttribute("data-fit")).toBe("icon");
});

test("without a button that has an icon, words can't go: nothing changes, and it says the words don't fit", () => {
  const row = group(`<button><span data-button-label="">Cancel</span></button>`);
  widths(row, 40, 80);
  expect(fitButtons(row)).toBe(true);
  expect(row.hasAttribute("data-fit")).toBe(false);
});

/** Puts an element's box from `top` to `bottom`. */
function rows(element: Element, top: number, bottom: number) {
  element.getBoundingClientRect = () =>
    ({ left: 0, right: 100, top, bottom, width: 100, height: bottom - top }) as DOMRect;
}

test("buttons that no longer share one row show only their icons; a group that may wrap (`data-wrap`) keeps its rows", () => {
  const row = group(
    `<button data-button-icon=""><span data-button-label="">Change Address</span></button><button><span data-button-label="">Remove</span></button><span role="tooltip">Tip</span>`,
  );
  widths(row, 256, 256);
  const [change, remove] = row.querySelectorAll("button");
  // Side by side: one row.
  rows(change!, 100, 140);
  rows(remove!, 100, 140);
  rows(row.querySelector("[role=tooltip]")!, 0, 20);
  expect(fitButtons(row)).toBe(false);
  // Remove under Change Address: two rows.
  rows(remove!, 148, 188);
  expect(fitButtons(row)).toBe(true);
  expect(row.getAttribute("data-fit")).toBe("icon");
  row.setAttribute("data-wrap", "");
  expect(fitButtons(row)).toBe(false);
  expect(row.hasAttribute("data-fit")).toBe(false);
});

test("a group's own buttons are the ones it fits: buttons of a group nested in it are that group's to fit", () => {
  const outer = group(
    `<div data-button-group=""><button data-button-icon=""><span data-button-label="">Show Locations</span></button></div>`,
  );
  const nested = outer.querySelector<HTMLElement>("[data-button-group]")!;
  widths(outer, 326, 300);
  widths(nested, 326, 300);
  // The nested group's words are cut (it showed its icons alone, or is still too narrow): the outer group has no
  // button of its own to turn, so it stays as it is, and never hides the nested group's words with its own state.
  widths(nested.querySelector("[data-button-label]")!, 1, 101);
  expect(fitButtons(outer)).toBe(false);
  expect(outer.hasAttribute("data-fit")).toBe(false);
});

test("a group showing only icons marks its own buttons with an icon, never those of a group nested in it", () => {
  const outer = group(
    `<button data-button-icon=""><span data-button-label="">Print Labels</span></button><div data-button-group=""><button data-button-icon=""><span data-button-label="">Show Locations</span></button></div>`,
  );
  const [own, nested] = Array.from(outer.querySelectorAll("button"));
  widths(outer, 100, 300, 80);
  expect(fitButtons(outer)).toBe(true);
  expect(own!.getAttribute("data-fit")).toBe("icon");
  expect(nested!.hasAttribute("data-fit")).toBe(false);
  widths(outer, 326, 300);
  expect(fitButtons(outer)).toBe(false);
  expect(own!.hasAttribute("data-fit")).toBe(false);
});
