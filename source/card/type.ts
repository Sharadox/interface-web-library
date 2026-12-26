import type { ReactNode } from "react";

interface CardBase {
  /** `danger`: for what can't be undone. */
  tone?: "danger";
  /**
   * A button before the content (Edit, Add, Remove): beside it, centered on the card's height; on a phone under the
   * heading, before what the card lists.
   */
  action?: ReactNode;
  /**
   * Where `action` sits: `middle`, beside the content, centered on the card's height (an Edit button), unless told;
   * `head`, on the heading's line, the content under both over the card's width (Add before what the card lists).
   */
  actionPlace?: "middle" | "head";
  children?: ReactNode;
}

/**
 * A titled card says what it is: its `description` is required beside its `title` (a short line, in plain words, for
 * someone who has never used an application). A title that is the thing's own name (a person, a warehouse) has
 * nothing to explain: it says so with `description={null}`. A card without a title may still have a description.
 */
export type CardProperties = CardBase &
  (
    | {
        title: string | undefined;
        /** What the card is and what it is for, under its title; `null` when the title is the thing's own name. */
        description: ReactNode;
      }
    | { title?: undefined; description?: ReactNode }
  );
