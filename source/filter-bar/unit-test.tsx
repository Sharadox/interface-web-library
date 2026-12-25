// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { FilterBar } from "@sharadox/interface-web-library/filter-bar";
import type { FilterBarWords } from "@sharadox/interface-web-library/filter-bar/type";

afterEach(cleanup);

const WORDS: FilterBarWords = {
  search: "Search",
  searchPlaceholder: "Number or Client",
  searchClear: "Clear the Search",
  filters: "Filters",
  filtersClear: "Clear Filters",
};
const CHIPS = [
  { value: "draft", label: "Drafts", count: 4 },
  { value: "quoted", label: "Quoted" },
  { value: "accepted", label: "Accepted", count: 0 },
];

function Several({
  onSearch = () => {},
  onSelected = () => {},
}: {
  onSearch?: (search: string) => void;
  onSelected?: (selected: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <FilterBar
      words={WORDS}
      search={search}
      onSearchChange={(value) => (setSearch(value), onSearch(value))}
      chips={CHIPS}
      selected={selected}
      onSelectedChange={(value) => (setSelected(value), onSelected(value))}
      className="mine"
    />
  );
}

test("a search field with its icon and a clear button once there is something to clear", () => {
  const search = vi.fn();
  const { container } = render(<Several onSearch={search} />);
  expect((container.firstElementChild as HTMLElement).className).toContain("mine");
  const field = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement;
  expect(field.placeholder).toBe("Number or Client");
  expect(screen.queryByRole("button", { name: "Clear the Search" })).toBeNull();
  fireEvent.change(field, { target: { value: "Ana" } });
  expect(search).toHaveBeenLastCalledWith("Ana");
  expect(field.value).toBe("Ana");
  fireEvent.click(screen.getByRole("button", { name: "Clear the Search" }));
  expect(search).toHaveBeenLastCalledWith("");
  expect(document.activeElement).toBe(field);
  fireEvent.change(field, { target: { value: "x" } });
  fireEvent.keyDown(field, { key: "Escape" });
  expect(search).toHaveBeenLastCalledWith("");
  fireEvent.keyDown(field, { key: "a" });
  expect(search).toHaveBeenCalledTimes(4);
});

test("chips toggle on and off, several at once, with their counts; Clear Filters empties them", () => {
  const selected = vi.fn();
  render(<Several onSelected={selected} />);
  expect(screen.getByRole("group", { name: "Filters" })).toBeTruthy();
  const drafts = screen.getByRole("button", { name: "Drafts 4" });
  expect(drafts.getAttribute("aria-pressed")).toBe("false");
  expect(screen.getByRole("button", { name: "Accepted 0" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Clear Filters" })).toBeNull();
  fireEvent.click(drafts);
  expect(selected).toHaveBeenLastCalledWith(["draft"]);
  expect(drafts.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Quoted" }));
  expect(selected).toHaveBeenLastCalledWith(["draft", "quoted"]);
  fireEvent.click(drafts);
  expect(selected).toHaveBeenLastCalledWith(["quoted"]);
  fireEvent.click(screen.getByRole("button", { name: "Clear Filters" }));
  expect(selected).toHaveBeenLastCalledWith([]);
});

test("one chip at a time when single; without chips or search, only what is given shows", () => {
  const change = vi.fn();
  const { rerender } = render(
    <FilterBar words={WORDS} chips={CHIPS} selected={["draft"]} onSelectedChange={change} single />,
  );
  expect(screen.queryByRole("searchbox")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Quoted" }));
  expect(change).toHaveBeenLastCalledWith(["quoted"]);
  fireEvent.click(screen.getByRole("button", { name: "Drafts 4" }));
  expect(change).toHaveBeenLastCalledWith([]);
  rerender(<FilterBar words={WORDS} search="" onSearchChange={() => {}} />);
  expect(screen.queryByRole("group")).toBeNull();
  expect(screen.getByRole("searchbox")).toBeTruthy();
});

test("disabled: the search, the chips and Clear Filters accept nothing until the data is there", () => {
  const change = vi.fn();
  const search = vi.fn();
  render(
    <FilterBar
      words={WORDS}
      search="Silva"
      onSearchChange={search}
      chips={CHIPS}
      selected={["draft"]}
      onSelectedChange={change}
      disabled
    />,
  );
  expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
  expect((screen.getByRole("button", { name: "Clear the Search" }) as HTMLButtonElement).disabled).toBe(true);
  for (const name of ["Drafts 4", "Quoted", "Accepted 0", "Clear Filters"])
    expect((screen.getByRole("button", { name }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByRole("group").getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "Quoted" }));
  expect(change).not.toHaveBeenCalled();
});

test("chips on by default (the person's own) show on, filled with aria-pressed, without a Clear that would change nothing", () => {
  render(<FilterBar words={WORDS} chips={CHIPS} selected={["draft", "quoted"]} clearable={false} />);
  expect(screen.getByRole("button", { name: "Drafts 4" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Quoted" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Accepted 0" }).getAttribute("aria-pressed")).toBe("false");
  expect(screen.queryByRole("button", { name: "Clear Filters" })).toBeNull();
});
