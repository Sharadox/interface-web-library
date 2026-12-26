import { useState } from "react";
import { FilterBar } from "@sharadox/interface-web-library/filter-bar";

const WORDS = {
  search: "Search",
  searchPlaceholder: "Number or Client",
  searchClear: "Clear the Search",
  filters: "Filters",
  filtersClear: "Clear Filters",
};

/** A search with words typed and two chips on, and an empty bar with chips only. */
export default function FilterBarFixture() {
  const [search, setSearch] = useState("Silva");
  const [selected, setSelected] = useState<string[]>(["quoted", "in-progress"]);
  const [single, setSingle] = useState<string[]>([]);
  const states = [
    { value: "draft", label: "Drafts", count: 4 },
    { value: "quoted", label: "Quoted", count: 7 },
    { value: "accepted", label: "Accepted and Booked", count: 2 },
    { value: "in-progress", label: "In Progress", count: 12 },
    { value: "delivered", label: "Delivered" },
  ];
  return (
    <>
      <FilterBar
        words={WORDS}
        search={search}
        onSearchChange={setSearch}
        chips={states}
        selected={selected}
        onSelectedChange={setSelected}
      />
      <FilterBar words={WORDS} chips={states.slice(0, 3)} selected={single} onSelectedChange={setSingle} single />
    </>
  );
}
