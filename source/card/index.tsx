"use client";
import { useSpotlight } from "@sharadox/pointer-web-library/spotlight";
import { classNames } from "@sharadox/web-library/class-name";
import { ButtonGroup } from "@sharadox/interface-web-library/button-group";
import styles from "./index.module.scss";
import type { CardProperties } from "@sharadox/interface-web-library/card/type";

/**
 * A card of the interface, in the company's look (`InterfaceTheme`: its corners, surface and edge, and the pointer's
 * light on them, which follows the pointer anywhere on the page): an optional heading over its content, with the
 * description under it that a titled card must have (what it is, in plain words; `null` when the title is the
 * thing's own name), edged in red for what can't be undone. An `action` (an Edit button, Add …) comes before the content: beside
 * it, centered on the card's height (or on the heading's line, `actionPlace="head"`, for Add over a list), and on a phone under the heading, before what the card lists. A card has one
 * group of actions: a card holding an `EditablePanel` gives its other buttons (Delete) to the panel's `extra`, beside
 * Edit, never to `action`, which would sit at another height. Marked `data-card`, for browser checks
 * (test-web-library's `findButtonAlignmentProblems`).
 *
 * @example
 * <Card title="Name" description="What people call you." action={<Button>Edit</Button>}>Ana Silva</Card>
 */
export function Card({ title, description, tone, action, actionPlace = "middle", children }: CardProperties) {
  const spotlight = useSpotlight<HTMLDivElement>();
  const heading = (
    <>
      {title && <h2 className={styles.title}>{title}</h2>}
      {description && <div className={styles.description}>{description}</div>}
    </>
  );
  if (!action)
    return (
      <div ref={spotlight} className={classNames(styles.card, tone && styles[tone])} data-card="">
        {heading}
        {children}
      </div>
    );
  const headed = Boolean(title || description);
  const filled = children !== undefined && children !== null && children !== false;
  return (
    <div
      ref={spotlight}
      data-card=""
      className={classNames(
        styles.card,
        styles.withAction,
        actionPlace === "head" ? styles.actionHead : headed && filled && styles.twoRows,
        tone && styles[tone],
      )}
    >
      {headed && <div className={styles.head}>{heading}</div>}
      <ButtonGroup className={styles.action}>{action}</ButtonGroup>
      {filled && <div className={styles.body}>{children}</div>}
    </div>
  );
}
