import { useId, type CSSProperties } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { ProgressBarProperties } from "@sharadox/interface-web-library/progress-bar/type";

/**
 * How far something has come, as a bar that fills smoothly: a label and the value in words above it ("Tasks Done ·
 * 3 of 4"), read aloud as a progress bar. Without a value it is busy, its fill sliding back and forth.
 *
 * @example
 * <ProgressBar label="Tasks Done" value={3} max={4} valueText="3 of 4" />
 */
export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  tone = "accent",
  hideLabel,
  className,
}: ProgressBarProperties) {
  const labelId = useId();
  const known = value !== undefined;
  const share = known && max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const percent = `${Math.round(share * 100)}%`;
  const text = known ? (valueText ?? percent) : undefined;
  return (
    <div data-tone={tone} className={classNames(styles.progress, styles[tone], className)}>
      <div className={styles.head}>
        <span id={labelId} className={classNames(styles.label, hideLabel && styles.hidden)}>
          {label}
        </span>
        {text && !hideLabel && (
          <span className={styles.value} aria-hidden="true">
            {text}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={known ? 0 : undefined}
        aria-valuemax={known ? max : undefined}
        aria-valuenow={known ? value : undefined}
        aria-valuetext={text}
        aria-busy={known ? undefined : true}
        className={styles.track}
      >
        <span
          data-part="fill"
          className={classNames(styles.fill, !known && styles.indeterminate)}
          style={{ "--progress": percent } as CSSProperties}
        />
      </div>
    </div>
  );
}
