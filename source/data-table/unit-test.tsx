// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DataTable } from "@sharadox/interface-web-library/data-table";
import type { ComponentProps } from "react";
import type { DataTableColumn, DataTableWords } from "@sharadox/interface-web-library/data-table/type";

// next/link prefetches what it links to: each link's prefetch setting is kept to be checked.
const linkPrefetch = new Map<string, boolean | null | undefined>();
vi.mock("next/link", () => ({
  default: ({ prefetch, ...properties }: ComponentProps<"a"> & { prefetch?: boolean | null }) => {
    linkPrefetch.set(String(properties.href), prefetch);
    return <a {...properties} />;
  },
}));
afterEach(cleanup);

interface Job {
  id: string;
  number: number;
  client: string;
  total: number;
}
const JOBS: Job[] = [
  { id: "a", number: 12, client: "Bea", total: 300 },
  { id: "b", number: 7, client: "Ana", total: 1200 },
  { id: "c", number: 30, client: "Cid", total: 50 },
];
const COLUMNS: DataTableColumn<Job>[] = [
  {
    key: "number",
    label: "Number",
    cell: (job) => `#${job.number}`,
    sortable: true,
    compare: (a, b) => a.number - b.number,
  },
  {
    key: "client",
    label: "Client",
    cell: (job) => job.client,
    sortable: true,
    compare: (a, b) => a.client.localeCompare(b.client),
  },
  { key: "total", label: "Total", cell: (job) => `€${job.total}`, align: "end", width: "120px" },
];
const WORDS: DataTableWords = {
  actions: "Actions",
  loading: "Loading Jobs…",
  sortBy: "Sort By",
  ascending: "Ascending",
  descending: "Descending",
};
const table = () => screen.getByRole("table", { name: "Jobs" });
const bodyRows = () => within(table()).getAllByRole("row").slice(1);
const firstCells = () => bodyRows().map((row) => within(row).getAllByRole("cell")[0]!.textContent);

test("a table of the rows with its caption and headers, and the same rows as a list of cards", () => {
  const { container } = render(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      className="mine"
    />,
  );
  expect((container.firstElementChild as HTMLElement).className).toContain("mine");
  expect(
    within(table())
      .getAllByRole("columnheader")
      .map((header) => header.textContent),
  ).toEqual(["Number", "Client", "Total"]);
  expect(firstCells()).toEqual(["#12", "#7", "#30"]);
  const total = within(table()).getAllByRole("columnheader")[2]!;
  expect(total.dataset.align).toBe("end");
  expect(total.style.width).toBe("120px");
  expect(total.getAttribute("aria-sort")).toBeNull();
  const cards = screen.getByRole("list", { name: "Jobs" });
  const items = within(cards).getAllByRole("listitem");
  expect(items).toHaveLength(3);
  expect(within(items[0]!).getByRole("heading", { level: 3 }).textContent).toBe("#12");
  expect(within(items[0]!).getByText("Client").nextElementSibling!.textContent).toBe("Bea");
});

test("sorting on the client: a header's button sorts up, then down; aria-sort says how", () => {
  render(<DataTable caption="Jobs" columns={COLUMNS} rows={JOBS} identify={(job) => job.id} words={WORDS} />);
  const number = within(table()).getByRole("columnheader", { name: /Number/ });
  expect(number.getAttribute("aria-sort")).toBe("none");
  fireEvent.click(within(number).getByRole("button"));
  expect(number.getAttribute("aria-sort")).toBe("ascending");
  expect(firstCells()).toEqual(["#7", "#12", "#30"]);
  fireEvent.click(within(number).getByRole("button"));
  expect(number.getAttribute("aria-sort")).toBe("descending");
  expect(firstCells()).toEqual(["#30", "#12", "#7"]);
  fireEvent.click(within(number).getByRole("button"));
  expect(number.getAttribute("aria-sort")).toBe("ascending");
  fireEvent.click(within(table()).getByRole("button", { name: "Client" }));
  expect(firstCells()).toEqual(["#7", "#12", "#30"]);
  expect(number.getAttribute("aria-sort")).toBe("none");
  // The cards' own sort, a select of every sortable column both ways.
  fireEvent.click(screen.getByRole("combobox", { name: "Sort By" }));
  fireEvent.click(screen.getByRole("option", { name: "Number, Descending" }));
  expect(firstCells()).toEqual(["#30", "#12", "#7"]);
});

test("sorting on the server: the parent keeps the sort, and the rows come as they are", () => {
  const change = vi.fn();
  const { rerender } = render(
    <DataTable
      caption="Jobs"
      columns={[{ ...COLUMNS[0]!, compare: undefined }, COLUMNS[1]!, COLUMNS[2]!]}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      sort={{ key: "number", direction: "descending" }}
      onSortChange={change}
    />,
  );
  expect(firstCells()).toEqual(["#12", "#7", "#30"]);
  const number = within(table()).getByRole("columnheader", { name: /Number/ });
  expect(number.getAttribute("aria-sort")).toBe("descending");
  fireEvent.click(within(number).getByRole("button"));
  expect(change).toHaveBeenLastCalledWith({ key: "number", direction: "ascending" });
  rerender(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      sort={null}
      onSortChange={change}
    />,
  );
  expect(firstCells()).toEqual(["#12", "#7", "#30"]);
  fireEvent.click(screen.getByRole("combobox", { name: "Sort By" }));
  fireEvent.click(screen.getByRole("option", { name: "Client, Ascending" }));
  expect(change).toHaveBeenLastCalledWith({ key: "client", direction: "ascending" });
});

test("row actions, a row that opens, and a row that links", () => {
  const select = vi.fn();
  const { rerender } = render(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      actions={(job) => <button>Open {job.number}</button>}
      onRowSelect={select}
    />,
  );
  expect(within(table()).getAllByRole("columnheader").at(-1)!.textContent).toBe("Actions");
  expect(within(table()).getAllByRole("button", { name: "Open 12" })).toHaveLength(1);
  fireEvent.click(within(table()).getByRole("button", { name: "#7" }));
  expect(select).toHaveBeenLastCalledWith(JOBS[1]);
  fireEvent.click(within(bodyRows()[2]!).getByText("€50"));
  expect(select).toHaveBeenLastCalledWith(JOBS[2]);
  fireEvent.click(within(table()).getByRole("button", { name: "Open 12" }));
  expect(select).toHaveBeenCalledTimes(2);
  const cards = within(screen.getByRole("list", { name: "Jobs" }));
  fireEvent.click(cards.getByRole("button", { name: "#30" }));
  expect(select).toHaveBeenLastCalledWith(JOBS[2]);
  rerender(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      rowHref={(job) => `/en/job/${job.number}`}
    />,
  );
  expect(within(table()).getByRole("link", { name: "#12" }).getAttribute("href")).toBe("/en/job/12");
  expect(cards.getByRole("link", { name: "#7" }).getAttribute("href")).toBe("/en/job/7");
});

test("while rows are on their way: skeleton rows like the rows, busy; the next page's mark at the end", () => {
  const { rerender } = render(
    <DataTable caption="Jobs" columns={COLUMNS} rows={undefined} identify={(job) => job.id} words={WORDS} />,
  );
  expect(table().getAttribute("aria-busy")).toBe("true");
  // Skeleton rows are silent: the status says it once per view.
  expect(table().querySelectorAll("tbody tr[aria-hidden]")).toHaveLength(3);
  expect(screen.getAllByRole("status", { name: "Loading Jobs…" })).toHaveLength(2);
  rerender(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      loading
      loadingRows={2}
      actions={() => <button>Open</button>}
      sentinel={<span data-testid="sentinel" />}
    />,
  );
  expect(table().querySelectorAll("tbody tr")).toHaveLength(5);
  expect(table().querySelectorAll("tbody tr[aria-hidden] td")).toHaveLength(8);
  expect(screen.getByTestId("sentinel")).toBeTruthy();
});

test("an empty list shows what it is given instead of the table", () => {
  render(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={[]}
      identify={(job: Job) => job.id}
      words={WORDS}
      empty={<p>No Jobs Yet</p>}
    />,
  );
  expect(screen.getByText("No Jobs Yet")).toBeTruthy();
  expect(screen.queryByRole("table")).toBeNull();
});

test("without sortable columns there is no sort select; another primary column heads the cards", () => {
  render(
    <DataTable
      caption="Jobs"
      columns={COLUMNS.map((column) => ({ ...column, sortable: false }))}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      primary="client"
    />,
  );
  expect(screen.queryByRole("combobox")).toBeNull();
  const first = within(screen.getByRole("list", { name: "Jobs" })).getAllByRole("listitem")[0]!;
  expect(within(first).getByRole("heading").textContent).toBe("Bea");
  expect(within(first).getByText("Number").nextElementSibling!.textContent).toBe("#12");
});

test("a row that opens a stored file (/file/…) never prefetches it; other rows keep next/link's prefetch", () => {
  render(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      rowHref={(job) => (job.id === "a" ? `/file/${job.id}.pdf` : `/en/job/${job.number}`)}
    />,
  );
  expect(within(table()).getByRole("link", { name: "#12" }).getAttribute("href")).toBe("/file/a.pdf");
  expect(linkPrefetch.get("/file/a.pdf")).toBe(false);
  expect(linkPrefetch.get("/en/job/7")).toBeUndefined();
});

test("density: comfortable by default, compact rows when asked (more of them in sight)", () => {
  const { container, rerender } = render(
    <DataTable caption="Jobs" columns={COLUMNS} rows={JOBS} identify={(job) => job.id} words={WORDS} />,
  );
  expect(container.firstElementChild!.getAttribute("data-density")).toBe("comfortable");
  rerender(
    <DataTable
      caption="Jobs"
      columns={COLUMNS}
      rows={JOBS}
      identify={(job) => job.id}
      words={WORDS}
      density="compact"
    />,
  );
  expect(container.firstElementChild!.getAttribute("data-density")).toBe("compact");
});

test("a column of long text wraps on several lines, so the other columns stay in sight; the others stay on one", () => {
  const columns = [{ ...COLUMNS[0]!, wrap: true }, ...COLUMNS.slice(1)];
  const { container } = render(
    <DataTable caption="Jobs" columns={columns} rows={JOBS} identify={(job) => job.id} words={WORDS} />,
  );
  const header = container.querySelector("thead th")!;
  expect(header.hasAttribute("data-wrap")).toBe(true);
  const row = container.querySelector("tbody tr")!;
  expect(row.children[0]!.hasAttribute("data-wrap")).toBe(true);
  expect(row.children[1]!.hasAttribute("data-wrap")).toBe(false);
});
