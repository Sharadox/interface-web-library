import { DateTimeField } from "@sharadox/interface-web-library/date-time-field";

const WORDS = { chooseDate: "Choose a Date", previousMonth: "Previous Month", nextMonth: "Next Month" };
const shared = { locale: "en-GB", words: WORDS, today: "2026-12-21", timeLabel: "Time" };

/** Empty with a hint, chosen, and refused. */
export default function DateTimeFieldFixture() {
  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 480 }}>
      <DateTimeField {...shared} label="Visit" timePlaceholder="Choose" hint="Lisbon time." minuteStep={30} />
      <DateTimeField {...shared} label="Delivery" defaultValue="2026-12-22T09:30" />
      <DateTimeField
        {...shared}
        label="Installation"
        defaultValue="2026-12-27T08:00"
        error="The workshop is closed on Sundays."
      />
    </div>
  );
}
