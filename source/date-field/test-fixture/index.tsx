import { DateField } from "@sharadox/interface-web-library/date-field";

const WORDS = { chooseDate: "Choose a Date", previousMonth: "Previous Month", nextMonth: "Next Month" };
const shared = { locale: "en-GB", words: WORDS, today: "2026-12-21" };

/** Empty with a hint, chosen, refused and disabled. */
export default function DateFieldFixture() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 360 }}>
      <DateField
        {...shared}
        label="Delivery"
        name="delivery"
        placeholder="dd/mm/yyyy"
        hint="A weekday after the workshop is done."
      />
      <DateField {...shared} label="Collection" defaultValue="2026-12-22" />
      <DateField {...shared} label="Installation" defaultValue="2026-12-02" error="Choose a day after the delivery." />
      <DateField {...shared} label="Measuring" defaultValue="2026-12-01" disabled />
    </div>
  );
}
