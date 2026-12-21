"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import {
  addDays,
  addMonths,
  monthWeeks,
  startOfWeek,
  todayIsoDate,
  zonedParts,
} from "@sharadox/interface-web-library/calendar-date";
import styles from "./index.module.scss";
import type { CalendarEvent, CalendarProperties, CalendarView } from "@sharadox/interface-web-library/calendar/type";

const DAY_MINUTES = 1440;
/** The shortest an event is drawn, so one with no length still shows. */
const SHORTEST = 20;
/** How many events a month cell lists before "N More". */
const MONTH_EVENTS = 3;
const VIEWS: CalendarView[] = ["day", "week", "month"];

/** An ISO date's days since 1970 (the calendar's minute counts start there). */
const dayNumber = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / 86_400_000;
const sayDate = (iso: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
const FULL_DATE: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

/** An event's piece on one day: its minutes from that day's midnight, and its lane among the events it overlaps. */
interface Segment {
  event: CalendarEvent;
  start: number;
  end: number;
  lane: number;
  lanes: number;
}

/**
 * An events calendar: a day, a week or a month, with Previous, Next and Today, and the view's buttons. In the day
 * and week views events sit by time on the hours of each day, those that overlap side by side, in their own scroll
 * area that opens at the working hours; below 720 px the week reads as a list of days. The month lists each day's
 * first events, the rest behind a More button that opens the day. Events are links (`href`) or buttons
 * (`onSelect`), placed in `timeZone`.
 *
 * @example
 * <Calendar events={appointments} locale="pt" timeZone="Europe/Lisbon" words={words} defaultView="week" />
 */
export function Calendar({
  events,
  words,
  locale,
  timeZone,
  view,
  defaultView = "week",
  onViewChange,
  date,
  defaultDate,
  onDateChange,
  today = todayIsoDate(timeZone),
  weekStart = 1,
  scrollHour = 7,
  onSelect,
  className,
}: CalendarProperties) {
  const [ownView, setOwnView] = useState(defaultView);
  const [ownDate, setOwnDate] = useState(defaultDate ?? today);
  const shownView = view ?? ownView;
  const shown = date ?? ownDate;
  const scroll = useRef<HTMLDivElement>(null);

  const changeView = (next: CalendarView) => {
    setOwnView(next);
    onViewChange?.(next);
  };
  const changeDate = (next: string) => {
    setOwnDate(next);
    onDateChange?.(next);
  };
  const step = (direction: number) =>
    changeDate(
      shownView === "month" ? addMonths(shown, direction) : addDays(shown, direction * (shownView === "week" ? 7 : 1)),
    );

  useEffect(() => {
    const area = scroll.current;
    if (area) area.scrollTop = area.scrollHeight * (scrollHour / 24);
  }, [shownView, scrollHour]);

  // Every event in minutes since 1970 in the time zone, read once.
  const timed = events.map((event) => ({
    event,
    start: minutesOf(event.start, timeZone),
    end: minutesOf(event.end, timeZone),
  }));
  const segmentsOf = (iso: string): Segment[] => {
    const from = dayNumber(iso) * DAY_MINUTES;
    const pieces = timed
      .map(({ event, start, end }) => ({
        event,
        start: Math.max(start, from) - from,
        end: Math.min(Math.max(end, start + SHORTEST), from + DAY_MINUTES) - from,
      }))
      .filter(({ start, end }) => start < DAY_MINUTES && end > 0)
      .sort((first, second) => first.start - second.start || second.end - first.end);
    return placeInLanes(pieces);
  };

  const week = startOfWeek(shown, weekStart);
  const days = shownView === "day" ? [shown] : Array.from({ length: 7 }, (_, index) => addDays(week, index));
  const title =
    shownView === "month"
      ? capital(sayDate(shown, locale, { month: "long", year: "numeric" }))
      : shownView === "day"
        ? capital(sayDate(shown, locale, FULL_DATE))
        : new Intl.DateTimeFormat(locale, {
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          }).formatRange(new Date(`${days[0]}T00:00:00Z`), new Date(`${days[6]}T00:00:00Z`));
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone });
  const sayTimes = (event: CalendarEvent) => time.formatRange(new Date(event.start), new Date(event.end));

  const eventLink = (event: CalendarEvent, style?: CSSProperties) => {
    const content = (
      <>
        <span className={styles.eventTitle}>{event.title}</span>
        <span className={styles.eventTime}>{sayTimes(event)}</span>
      </>
    );
    const shared = { className: styles.event, style, "data-tone": event.tone ?? "accent" };
    return event.href ? (
      <Link key={event.id} href={event.href} {...shared}>
        {content}
      </Link>
    ) : (
      <button key={event.id} type="button" {...shared} onClick={() => onSelect?.(event)}>
        {content}
      </button>
    );
  };

  return (
    <section className={classNames(styles.calendar, className)} aria-label={title}>
      <div className={styles.toolbar}>
        <div className={styles.moves}>
          <button type="button" className={styles.control} onClick={() => changeDate(today)}>
            {words.today}
          </button>
          <button type="button" className={styles.square} aria-label={words.previous} onClick={() => step(-1)}>
            <Icon name="chevron-left" />
          </button>
          <button type="button" className={styles.square} aria-label={words.next} onClick={() => step(1)}>
            <Icon name="chevron-right" />
          </button>
        </div>
        <h2 className={styles.title} aria-live="polite">
          {title}
        </h2>
        <div role="group" aria-label={words.views} className={styles.views}>
          {VIEWS.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.view}
              aria-pressed={option === shownView}
              onClick={() => changeView(option)}
            >
              {words[option]}
            </button>
          ))}
        </div>
      </div>

      {shownView === "month" ? (
        <div className={styles.monthScroll}>
          <div role="grid" aria-label={title} data-testid="month-grid" className={styles.month}>
            <div role="row" className={styles.monthRow}>
              {monthWeeks(shown, weekStart)[0]!.map((iso) => (
                <div key={iso} role="columnheader" className={styles.weekday}>
                  {sayDate(iso, locale, { weekday: "short" })}
                </div>
              ))}
            </div>
            {monthWeeks(shown, weekStart).map((weekDays) => (
              <div key={weekDays[0]} role="row" className={styles.monthRow}>
                {weekDays.map((iso) => {
                  const segments = segmentsOf(iso);
                  const hidden = segments.length - MONTH_EVENTS;
                  return (
                    <div
                      key={iso}
                      role="gridcell"
                      aria-label={capital(sayDate(iso, locale, FULL_DATE))}
                      aria-current={iso === today ? "date" : undefined}
                      data-outside={iso.slice(0, 7) === shown.slice(0, 7) ? undefined : ""}
                      className={styles.monthDay}
                    >
                      <span className={styles.dayNumber}>{Number(iso.slice(8))}</span>
                      {segments.slice(0, MONTH_EVENTS).map(({ event }) => eventLink(event))}
                      {hidden > 0 && (
                        <button
                          type="button"
                          className={styles.more}
                          onClick={() => {
                            changeDate(iso);
                            changeView("day");
                          }}
                        >
                          {words.more(hidden)}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div ref={scroll} className={classNames(styles.timeScroll, shownView === "week" && styles.wide)}>
            <div
              data-testid="time-grid"
              className={styles.timeGrid}
              style={{ "--calendar-days": days.length } as CSSProperties}
            >
              <div className={styles.hours} aria-hidden="true">
                {Array.from({ length: 24 }, (_, hour) => (
                  <span key={hour} className={styles.hour}>
                    {time.format(new Date(Date.UTC(2026, 0, 1, hour)))}
                  </span>
                ))}
              </div>
              {days.map((iso) => (
                <div
                  key={iso}
                  role="group"
                  aria-label={capital(sayDate(iso, locale, FULL_DATE))}
                  aria-current={iso === today ? "date" : undefined}
                  className={styles.column}
                >
                  <div className={styles.columnHeader} aria-hidden="true">
                    <span className={styles.weekday}>{sayDate(iso, locale, { weekday: "short" })}</span>
                    <span className={styles.dayNumber}>{Number(iso.slice(8))}</span>
                  </div>
                  <div className={styles.dayBody}>
                    {segmentsOf(iso).map(({ event, start, end, lane, lanes }) =>
                      eventLink(event, {
                        top: `${(start / DAY_MINUTES) * 100}%`,
                        height: `${((end - start) / DAY_MINUTES) * 100}%`,
                        left: `${(lane / lanes) * 100}%`,
                        width: `${100 / lanes}%`,
                      }),
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {shownView === "week" && (
            <ol data-testid="day-list" className={styles.dayList}>
              {days.map((iso) => {
                const label = capital(sayDate(iso, locale, FULL_DATE));
                return (
                  <li
                    key={iso}
                    aria-label={label}
                    aria-current={iso === today ? "date" : undefined}
                    className={styles.listDay}
                  >
                    <span className={styles.listDate}>{label}</span>
                    <ul className={styles.listEvents}>
                      {segmentsOf(iso).map(({ event }) => (
                        <li key={event.id}>{eventLink(event)}</li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

/** An instant's minutes since 1970 as the clock in the time zone reads it. */
function minutesOf(instant: Date | string, timeZone?: string): number {
  const parts = zonedParts(new Date(instant), timeZone);
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 60_000;
}

/** Lanes for a day's pieces (sorted by start): each takes the first lane free, and a cluster of overlaps shares its lane count. */
function placeInLanes(pieces: { event: CalendarEvent; start: number; end: number }[]): Segment[] {
  const placed: Segment[] = [];
  let cluster: Segment[] = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];
  const closeCluster = () => {
    for (const segment of cluster) segment.lanes = laneEnds.length;
    cluster = [];
    laneEnds = [];
  };
  for (const piece of pieces) {
    if (piece.start >= clusterEnd) closeCluster();
    let lane = laneEnds.findIndex((end) => end <= piece.start);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = piece.end;
    const segment = { ...piece, lane, lanes: 1 };
    cluster.push(segment);
    placed.push(segment);
    clusterEnd = Math.max(clusterEnd, piece.end);
  }
  closeCluster();
  return placed;
}

const capital = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1);
