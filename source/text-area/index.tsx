"use client";
import { useId } from "react";
import { classNames } from "@sharadox/web-library/class-name";
import { Tip } from "@sharadox/interface-web-library/tip";
import styles from "./index.module.scss";
import type { TextAreaProperties } from "@sharadox/interface-web-library/text-area/type";

/**
 * A labelled text area for longer writing, the text field's twin: the same label, tip, hint, error, border, focus and
 * colors, resized only in height, with the interface's thin scrollbar. The hint and error are tied to it for screen
 * readers.
 *
 * @example
 * <TextArea label="Statement" name="statement" rows={5} maxLength={2000} hint="Up to 2000 characters." />
 */
export function TextArea({ label, tip, hint, error, className, id, ...area }: TextAreaProperties) {
  const generated = useId();
  const areaId = id ?? generated;
  const hintId = `${areaId}-hint`;
  const errorId = `${areaId}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={classNames(styles.field, className)}>
      <span className={styles.label}>
        <label htmlFor={areaId}>{label}</label>
        {tip && <Tip text={tip.text} label={tip.label} />}
      </span>
      <textarea
        {...area}
        id={areaId}
        className={classNames(styles.area, error && styles.invalid)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {hint && (
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
