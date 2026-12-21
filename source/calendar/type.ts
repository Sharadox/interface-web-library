import type { StatusTone } from "@sharadox/interface-web-library/status-badge/type";

/** What the calendar shows: one day, a week, or a month. */
export type CalendarView = "day" | "week" | "month";

/** Something that happens at a time: an appointment, a delivery, a visit. */
export interface CalendarEvent {
  id: string;
  /** What it is, in Title Case ("Deliver Curtains"). */
  title: string;
  /** When it starts and ends: instants (`Date`, or ISO text with its offset). */
  start: Date | string;
  end: Date | string;
  /** Its color, as a status badge's (`accent` unless told). */
  tone?: StatusTone;
  /** Where it opens, as a link; otherwise a button calling `onSelect`. */
  href?: string;
}

/** The calendar's words, in the reader's language and Title Case. */
export interface CalendarWords {
  /** The name of the view buttons' group ("View"). */
  views: string;
  day: string;
  week: string;
  month: string;
  today: string;
  /** The buttons moving a day, week or month back and forward. */
  previous: string;
  next: string;
  /** The button opening a day with more events than its month cell shows ("2 More"). */
  more: (count: number) => string;
}

export interface CalendarProperties {
  events: readonly CalendarEvent[];
  words: CalendarWords;
  /** The language of names, dates and times (`Intl`). */
  locale: string;
  /** The time zone events are placed in (the browser's when left out). */
  timeZone?: string;
  /** The view, when the parent keeps it; otherwise `defaultView` (the week) starts it. */
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** A day of the period shown (an ISO date), when the parent keeps it; otherwise `defaultDate` (today) starts it. */
  date?: string;
  defaultDate?: string;
  onDateChange?: (date: string) => void;
  /** Today (an ISO date; today in the time zone when left out). */
  today?: string;
  /** The first day of the week: 0 Sunday, 1 Monday (the default)… */
  weekStart?: number;
  /** The hour the day and week views open scrolled to (7 by default). */
  scrollHour?: number;
  /** An event without `href` pressed. */
  onSelect?: (event: CalendarEvent) => void;
  className?: string;
}
