"use client";

import { createContext, useContext, useId, useState } from "react";
import { createPortal } from "react-dom";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { SectionActionProperties, SectionProperties } from "@sharadox/interface-web-library/section/type";

/** The heading row's action place of the nearest section: undefined outside any, null until it is drawn. */
const ActionPlace = createContext<HTMLElement | null | undefined>(undefined);

/**
 * A section of a page, or a sub-section of one (`level={3}`): its heading, the line saying what it is, its Add or
 * primary action in the heading's row at its end (full width under the line on a phone), always before the content.
 * Every section of every application looks the same: one heading style per level, the action in one place. An Add
 * drawn deep inside the content, beside the form state it opens, goes there with `SectionAction`.
 *
 * @example
 * <Section id="approvals" title="Approvals" description="Choices the client approves." action={<Button>Add Approval</Button>}>
 *   <ApprovalList … />
 * </Section>
 */
export function Section({
  id,
  title,
  description,
  action,
  level = 2,
  hideTitle,
  className,
  children,
}: SectionProperties) {
  const titleId = `${useId()}-title`;
  const [place, setPlace] = useState<HTMLElement | null>(null);
  const Heading = `h${level}` as const;
  return (
    <section
      id={id}
      className={classNames(styles.section, level === 3 && styles.sub, className)}
      {...(hideTitle ? { "aria-label": title } : { "aria-labelledby": titleId })}
    >
      <header className={classNames(styles.head, hideTitle && styles.bare)}>
        {!hideTitle && (
          <div className={styles.text}>
            <Heading id={titleId} className={level === 3 ? styles.subTitle : styles.title}>
              {title}
            </Heading>
            {description && <div className={styles.description}>{description}</div>}
          </div>
        )}
        <div ref={setPlace} className={styles.action}>
          {action}
        </div>
      </header>
      <ActionPlace.Provider value={place}>{children}</ActionPlace.Provider>
    </section>
  );
}

/**
 * Puts an Add (or a section's primary action) in the nearest `Section`'s heading row, wherever it is drawn: the
 * button keeps its state where it is (the form it opens), only its place changes. Outside any section it stays where
 * it is, at the row's end.
 *
 * @example
 * <SectionAction><Button icon="plus" onClick={() => setAdding(true)}>Add Request</Button></SectionAction>
 */
export function SectionAction({ children }: SectionActionProperties) {
  const place = useContext(ActionPlace);
  if (place === undefined) return <div className={styles.inline}>{children}</div>;
  return place ? createPortal(children, place) : null;
}
