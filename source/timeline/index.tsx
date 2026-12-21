import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { TimelineProperties } from "@sharadox/interface-web-library/timeline/type";

/**
 * What happened, in order: an ordered list of events down a line, each with its mark (a dot or an icon in its
 * tone's color), its title, its time and its details. The newest first with `reversed`.
 *
 * @example
 * <Timeline label="History" items={[{ key: "sent", title: "Quotation Sent", time: "2026-12-01T10:00:00Z", timeText: "1 Dec, 10:00" }]} />
 */
export function Timeline({ label, items, reversed, className }: TimelineProperties) {
  const shown = reversed ? items.toReversed() : items;
  return (
    <ol aria-label={label} className={classNames(styles.timeline, className)}>
      {shown.map(({ key, title, time, timeText, description, icon, tone = "neutral" }) => (
        <li key={key} data-tone={tone} className={classNames(styles.item, styles[tone])}>
          <span className={styles.mark} aria-hidden="true">
            {icon ? <Icon name={icon} /> : <span data-part="dot" className={styles.dot} />}
          </span>
          <div className={styles.body}>
            <div className={styles.head}>
              <span className={styles.title}>{title}</span>
              {time && (
                <time className={styles.time} dateTime={time}>
                  {timeText ?? time}
                </time>
              )}
            </div>
            {description && <div className={styles.description}>{description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
