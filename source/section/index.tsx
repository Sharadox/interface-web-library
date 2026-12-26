"use client";

import { createContext, useContext, useId, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { SectionActionProperties, SectionProperties } from "@sharadox/interface-web-library/section/type";

/**
 * Where a section's heading row keeps its action: the element once drawn, told to whoever waits for it. A store, not
 * state: the section never draws itself again for it (its content's own updates, a suspended read's retry, stay
 * untouched); only the actions moving there do.
 */
interface ActionPlaceStore {
  read: () => HTMLElement | null;
  set: (element: HTMLElement | null) => void;
  subscribe: (listener: () => void) => () => void;
}

function createActionPlace(): ActionPlaceStore {
  let element: HTMLElement | null = null;
  const listeners = new Set<() => void>();
  return {
    read: () => element,
    set: (next) => {
      element = next;
      for (const listener of listeners) listener();
    },
    // Told at once too: whoever subscribes after the place was drawn still finds it.
    subscribe: (listener) => {
      listeners.add(listener);
      listener();
      return () => listeners.delete(listener);
    },
  };
}

/** The nearest section's action place; none outside any section. */
const ActionPlace = createContext<ActionPlaceStore | null>(null);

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
  const [place] = useState(createActionPlace);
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
        <div ref={(element) => place.set(element)} className={styles.action}>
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
  const store = useContext(ActionPlace);
  // No row at the first draw, as on the server (which has no heading row to move it into): the browser's first draw,
  // hydration included, is then the server's. The row comes in the layout phase, before anything is painted, so a
  // Suspense fallback's action (whose passive effects may wait) finds its place too.
  const [place, setPlace] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!store) return;
    return store.subscribe(() => setPlace(store.read()));
  }, [store]);
  if (!store) return <div className={styles.inline}>{children}</div>;
  return place ? createPortal(children, place) : null;
}
