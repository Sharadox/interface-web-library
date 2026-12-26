import { ActionMenu } from "@sharadox/interface-web-library/action-menu";
import { DataTable } from "@sharadox/interface-web-library/data-table";
import { StatusBadge } from "@sharadox/interface-web-library/status-badge";
import type { DataTableColumn } from "@sharadox/interface-web-library/data-table/type";

interface Job {
  id: string;
  number: number;
  client: string;
  state: "Quoted" | "In Progress" | "Delivered";
  finish: string;
  total: string;
}
const JOBS: Job[] = [
  { id: "1", number: 12, client: "Ana Silva", state: "In Progress", finish: "14 March", total: "€1,240.00" },
  { id: "2", number: 7, client: "Hotel Atlântico", state: "Quoted", finish: "2 April", total: "€8,915.50" },
  { id: "3", number: 30, client: "Bea Costa", state: "Delivered", finish: "1 March", total: "€320.00" },
];
const TONES = { Quoted: "neutral", "In Progress": "accent", Delivered: "success" } as const;
const COLUMNS: DataTableColumn<Job>[] = [
  {
    key: "number",
    label: "Job",
    cell: (job) => `Job ${job.number}`,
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
  { key: "state", label: "State", cell: (job) => <StatusBadge tone={TONES[job.state]}>{job.state}</StatusBadge> },
  { key: "finish", label: "Estimated Finish", cell: (job) => job.finish },
  { key: "total", label: "Total", cell: (job) => job.total, align: "end" },
];
const WORDS = {
  actions: "Actions",
  loading: "Loading Jobs…",
  sortBy: "Sort By",
  ascending: "Ascending",
  descending: "Descending",
};

/** Jobs sorted by number with a row menu and the next page loading; then an empty list. */
export default function DataTableFixture() {
  return (
    <>
      <DataTable
        caption="Jobs"
        columns={COLUMNS}
        rows={JOBS}
        identify={(job) => job.id}
        words={WORDS}
        rowHref={(job) => `#job-${job.number}`}
        actions={(job) => (
          <ActionMenu
            label={`More for Job ${job.number}`}
            items={[{ key: "open", label: "Open", onSelect: () => {} }]}
          />
        )}
        loading
        loadingRows={1}
      />
      <DataTable
        caption="Supplier Orders"
        columns={COLUMNS}
        rows={[]}
        identify={(job: Job) => job.id}
        words={WORDS}
        empty={<p style={{ margin: 0, textAlign: "center" }}>No Supplier Orders Yet</p>}
      />
    </>
  );
}
