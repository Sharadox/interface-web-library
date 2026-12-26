import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { StatusBadgeProperties } from "@sharadox/interface-web-library/status-badge/type";

/**
 * A thing's state in a small pill: its words, and a dot (or an icon) in its tone's color, so the state reads in
 * words first and color only helps. The tone changes smoothly.
 *
 * @example
 * <StatusBadge tone="warning" icon="clock">Waiting for Material</StatusBadge>
 */
export function StatusBadge({ tone = "neutral", icon, children, className, ...span }: StatusBadgeProperties) {
  return (
    <span {...span} data-tone={tone} className={classNames(styles.badge, styles[tone], className)}>
      {icon ? <Icon name={icon} /> : <span data-part="dot" className={styles.dot} aria-hidden="true" />}
      <span className={styles.text}>{children}</span>
    </span>
  );
}
