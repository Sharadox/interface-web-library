// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CommandSearch } from "@sharadox/interface-web-library/command-search";
import type { CommandSearchGroup } from "@sharadox/interface-web-library/command-search/type";

beforeEach(() => {
  vi.useFakeTimers();
  // happy-dom's dialog: open and close as a browser's would.
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
  HTMLDialogElement.prototype.show = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const WORDS = {
  open: "Search",
  title: "Search Everything",
  placeholder: "Numbers, Names or Actions",
  close: "Close",
  empty: "Nothing Found",
  loading: "Searching…",
  results: "Results",
};
const SUGGESTIONS: CommandSearchGroup[] = [
  {
    key: "action",
    label: "Actions",
    results: [{ key: "job-add", label: "Add Job", href: "/en/job#add", icon: "plus" }],
  },
];
const FOUND: CommandSearchGroup[] = [
  {
    key: "job",
    label: "Jobs",
    results: [
      { key: "1", label: "Job 2026/1", description: "Ana Silva · Curtains", href: "/en/job/1", icon: "wrench" },
      { key: "2", label: "Job 2026/2", href: "/en/job/2" },
    ],
  },
  { key: "none", label: "Clients", results: [] },
];

/** The search has left (its dialog's leaving animation is over). */
const gone = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(400);
  });
  expect(screen.queryByRole("combobox")).toBeNull();
};
const settle = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(200);
  });
};

test("a button opens it, the suggestions show before anything is typed, and a typed search shows its results", async () => {
  const search = vi.fn<(query: string, signal: AbortSignal) => Promise<CommandSearchGroup[]>>(async () => FOUND);
  render(<CommandSearch words={WORDS} search={search} suggestions={SUGGESTIONS} className="mine" />);
  const button = screen.getByRole("button", { name: /^Search/ });
  expect(button.closest(".mine")).toBeTruthy();
  expect(button.textContent).toContain("Ctrl K");
  fireEvent.click(button);
  const box = screen.getByRole("combobox", { name: "Search Everything" });
  expect(box.getAttribute("placeholder")).toBe("Numbers, Names or Actions");
  expect(screen.getByRole("option", { name: "Add Job" }).getAttribute("href")).toBe("/en/job#add");
  expect(screen.getByRole("group", { name: "Actions" })).toBeTruthy();
  fireEvent.change(box, { target: { value: "2026/1" } });
  expect(screen.getByRole("status").textContent).toBe("Searching…");
  await settle();
  expect(search).toHaveBeenCalledTimes(1);
  expect(search.mock.calls[0]![0]).toBe("2026/1");
  expect(screen.getByRole("option", { name: /Job 2026\/1/ }).textContent).toContain("Ana Silva · Curtains");
  expect(screen.queryByRole("group", { name: "Clients" })).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("");
});

test("the arrows move through every result, wrapping; Enter opens the one marked and closes the search", async () => {
  render(<CommandSearch words={WORDS} search={async () => FOUND} />);
  fireEvent.click(screen.getByRole("button", { name: /^Search/ }));
  const box = screen.getByRole("combobox");
  fireEvent.change(box, { target: { value: "job" } });
  await settle();
  const first = screen.getByRole("option", { name: /Job 2026\/1/ });
  const second = screen.getByRole("option", { name: "Job 2026/2" });
  expect(first.getAttribute("aria-selected")).toBe("true");
  expect(box.getAttribute("aria-activedescendant")).toBe(first.id);
  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(second.getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(first.getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(box, { key: "ArrowUp" });
  expect(second.getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(box, { key: "x" });
  const clicked = vi.fn((event: Event) => event.preventDefault());
  second.addEventListener("click", clicked);
  fireEvent.keyDown(box, { key: "Enter" });
  expect(clicked).toHaveBeenCalledTimes(1);
  await gone();
});

test("nothing found says so; Enter with nothing does nothing; a stale answer never replaces a newer one", async () => {
  let answer: (groups: CommandSearchGroup[]) => void = () => {};
  const search = vi
    .fn<(query: string, signal: AbortSignal) => Promise<CommandSearchGroup[]>>()
    .mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)))
    .mockImplementation(async () => []);
  render(<CommandSearch words={WORDS} search={search} />);
  fireEvent.click(screen.getByRole("button", { name: /^Search/ }));
  const box = screen.getByRole("combobox");
  // No suggestions: nothing listed before typing, and nothing to open.
  fireEvent.keyDown(box, { key: "Enter" });
  fireEvent.keyDown(box, { key: "ArrowDown" });
  fireEvent.change(box, { target: { value: "first" } });
  await settle();
  fireEvent.change(box, { target: { value: "second" } });
  await settle();
  expect(search.mock.calls[0]![1].aborted).toBe(true);
  await act(async () => answer(FOUND));
  expect(screen.queryByRole("option")).toBeNull();
  expect(screen.getByText("Nothing Found")).toBeTruthy();
  // Emptied again: back to the (no) suggestions, never "Nothing Found".
  fireEvent.change(box, { target: { value: "  " } });
  expect(screen.queryByText("Nothing Found")).toBeNull();
});

test("a refused search shows nothing found, never an error left on screen", async () => {
  render(<CommandSearch words={WORDS} search={async () => Promise.reject(new Error("refused"))} />);
  fireEvent.click(screen.getByRole("button", { name: /^Search/ }));
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "x" } });
  await settle();
  expect(screen.getByText("Nothing Found")).toBeTruthy();
});

test("Ctrl+K or Cmd+K opens it from anywhere (unless turned off); a click on a result closes it; Close closes it", async () => {
  const { unmount } = render(
    <CommandSearch words={WORDS} search={async () => FOUND} suggestions={[...SUGGESTIONS, ...FOUND]} />,
  );
  fireEvent.keyDown(window, { key: "k" });
  expect(screen.queryByRole("combobox")).toBeNull();
  fireEvent.keyDown(window, { key: "K", ctrlKey: true });
  expect(screen.getByRole("combobox")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await gone();
  fireEvent.keyDown(window, { key: "k", metaKey: true });
  // The arrows go from the first group's results into the next group's.
  const box = screen.getByRole("combobox");
  fireEvent.keyDown(box, { key: "ArrowDown" });
  expect(screen.getByRole("option", { name: /Job 2026\/1/ }).getAttribute("aria-selected")).toBe("true");
  const option = screen.getByRole("option", { name: "Job 2026/2" });
  option.addEventListener("click", (event) => event.preventDefault());
  fireEvent.mouseMove(option);
  expect(option.getAttribute("aria-selected")).toBe("true");
  fireEvent.click(option);
  await gone();
  unmount();
  render(<CommandSearch words={WORDS} search={async () => FOUND} shortcut={false} compact />);
  fireEvent.keyDown(window, { key: "k", ctrlKey: true });
  expect(screen.queryByRole("combobox")).toBeNull();
  // Compact: only the icon shows; its name is still the words.
  expect(screen.getByRole("button", { name: "Search" }).getAttribute("data-compact")).toBe("");
});

test("on a Mac the shortcut reads ⌘ K", () => {
  const platform = vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
  render(<CommandSearch words={WORDS} search={async () => []} />);
  expect(screen.getByRole("button", { name: /^Search/ }).textContent).toContain("⌘ K");
  platform.mockRestore();
});

test("on the server the shortcut reads Ctrl K", async () => {
  const { renderToString } = await import("react-dom/server");
  vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
  expect(renderToString(<CommandSearch words={WORDS} search={async () => []} />)).toContain("Ctrl K");
  vi.restoreAllMocks();
});

test("without the shortcut (a phone's menu), the button names no keys", () => {
  const { container } = render(<CommandSearch words={WORDS} search={async () => FOUND} shortcut={false} />);
  expect(container.querySelector("kbd")).toBeNull();
  expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();
});
