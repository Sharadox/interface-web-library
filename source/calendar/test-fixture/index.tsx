import { Calendar } from "@sharadox/interface-web-library/calendar";
import type { CalendarEvent } from "@sharadox/interface-web-library/calendar/type";

const WORDS = {
  views: "View",
  day: "Day",
  week: "Week",
  month: "Month",
  today: "Today",
  previous: "Previous",
  next: "Next",
  more: (count: number) => `${count} More`,
};
const at = (day: number, start: string, end: string) => ({
  start: `2026-12-${day}T${start}:00Z`,
  end: `2026-12-${day}T${end}:00Z`,
});
const EVENTS: CalendarEvent[] = [
  { id: "1", title: "Measure Sofa", tone: "accent", ...at(21, "08:00", "09:30") },
  { id: "2", title: "Deliver Curtains", tone: "success", href: "#", ...at(21, "09:00", "10:00") },
  { id: "3", title: "Collect Armchair", tone: "warning", ...at(22, "10:00", "11:30") },
  { id: "4", title: "Install Blinds", tone: "danger", ...at(23, "13:00", "15:00") },
  { id: "5", title: "Fabric Samples", tone: "neutral", ...at(24, "11:00", "11:30") },
  { id: "6", title: "Visit 1", ...at(10, "08:00", "09:00") },
  { id: "7", title: "Visit 2", ...at(10, "09:00", "10:00") },
  { id: "8", title: "Visit 3", ...at(10, "10:00", "11:00") },
  { id: "9", title: "Visit 4", ...at(10, "11:00", "12:00") },
];
const shared = { events: EVENTS, locale: "en-GB", timeZone: "UTC", words: WORDS, today: "2026-12-21", scrollHour: 7 };

/** The week (a list of days on narrow screens), the month with a full day, and one day. */
export default function CalendarFixture() {
  return (
    <div style={{ display: "grid", gap: 32 }}>
      <Calendar {...shared} defaultDate="2026-12-21" />
      <Calendar {...shared} defaultView="month" defaultDate="2026-12-21" />
      <Calendar {...shared} defaultView="day" defaultDate="2026-12-21" />
    </div>
  );
}
