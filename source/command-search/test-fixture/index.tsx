"use client";
import { CommandSearch } from "@sharadox/interface-web-library/command-search";
import type { CommandSearchGroup } from "@sharadox/interface-web-library/command-search/type";

const WORDS = {
  open: "Search",
  title: "Search Everything",
  placeholder: "Numbers, Names or Actions",
  close: "Close",
  empty: "Nothing Found",
  loading: "Searching…",
  results: "Results",
};
const ACTIONS: CommandSearchGroup[] = [
  {
    key: "action",
    label: "Actions",
    results: [
      { key: "job-add", label: "Add Job", href: "#job-add", icon: "plus" },
      { key: "lead-add", label: "Add Lead", href: "#lead-add", icon: "plus" },
    ],
  },
];
const FOUND: CommandSearchGroup[] = [
  {
    key: "job",
    label: "Jobs",
    results: [
      {
        key: "1",
        label: "Job 2026/1",
        description: "Ana Silva · Living Room Curtains",
        href: "#job-1",
        icon: "wrench",
      },
      { key: "2", label: "Job 2026/12", description: "Bruno Costa · Sofa Upholstery", href: "#job-12", icon: "wrench" },
    ],
  },
  {
    key: "client",
    label: "Clients",
    results: [{ key: "ana", label: "Ana Silva", description: "ana@example.com", href: "#ana", icon: "users" }],
  },
];

/** The search's button, and its compact form; typing "2026" finds two jobs and a client, anything else nothing. */
export default function CommandSearchFixture() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, maxWidth: 320 }}>
      <CommandSearch
        words={WORDS}
        suggestions={ACTIONS}
        search={async (query) => (query.includes("2026") ? FOUND : [])}
      />
      <CommandSearch words={WORDS} search={async () => []} compact shortcut={false} />
    </div>
  );
}
