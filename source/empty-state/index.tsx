import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { EmptyStateProperties } from "@sharadox/interface-web-library/empty-state/type";

/**
 * What a list or an area shows while it has nothing: an icon, a heading, a line on what will bring something here,
 * and the action that adds the first one, centered.
 *
 * @example
 * <EmptyState icon="package" title="No Supplier Orders" description="Orders appear once a job needs material." action={<Button>Add Order</Button>} />
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  headingLevel = 3,
  compact,
  className,
}: EmptyStateProperties) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={classNames(styles.empty, compact && styles.compact, className)}>
      {icon && (
        <span className={styles.icon}>
          <Icon name={icon} />
        </span>
      )}
      <Heading className={styles.title}>{title}</Heading>
      {description && <div className={styles.description}>{description}</div>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
