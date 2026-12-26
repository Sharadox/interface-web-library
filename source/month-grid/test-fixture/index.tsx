import { useState } from "react";
import { MonthGrid } from "@sharadox/interface-web-library/month-grid";

const WORDS = { previousMonth: "Previous Month", nextMonth: "Next Month" };

/** A month with a range marked, today, and days past the latest that can't be chosen. */
export default function MonthGridFixture() {
  const [focused, setFocused] = useState("2026-12-15");
  return (
    <div style={{ maxWidth: 320 }}>
      <MonthGrid
        focused={focused}
        onFocusChange={setFocused}
        onChoose={() => {}}
        locale="en-GB"
        today="2026-12-21"
        max="2026-12-28"
        words={WORDS}
        mark={(iso) =>
          iso === "2026-12-08"
            ? "start"
            : iso === "2026-12-11"
              ? "end"
              : iso > "2026-12-08" && iso < "2026-12-11"
                ? "inside"
                : undefined
        }
      />
    </div>
  );
}
