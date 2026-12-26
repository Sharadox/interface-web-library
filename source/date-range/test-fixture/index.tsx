import { DateRange } from "@sharadox/interface-web-library/date-range";

const WORDS = {
  chooseDates: "Choose Dates",
  start: "Start",
  end: "End",
  previousMonth: "Previous Month",
  nextMonth: "Next Month",
};
const shared = { locale: "en-GB", words: WORDS, today: "2026-12-21" };

/** Empty with a hint, chosen, and refused. */
export default function DateRangeFixture() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 400 }}>
      <DateRange {...shared} label="Absence" name="absence" placeholder="dd/mm/yyyy" hint="Both days included." />
      <DateRange {...shared} label="Holidays" defaultValue={{ start: "2026-12-24", end: "2027-01-02" }} />
      <DateRange
        {...shared}
        label="Booking"
        defaultValue={{ start: "2026-12-10", end: "" }}
        error="Choose the last day too."
      />
    </div>
  );
}
