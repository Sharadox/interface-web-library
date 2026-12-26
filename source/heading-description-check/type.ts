/** One titled heading with nothing under it saying what it is. */
export interface UndescribedHeading {
  /** Its file, from the folder looked in (`role-list/index.tsx`). */
  file: string;
  /** The line its element starts on, from 1. */
  line: number;
  /** The component it is (`Card`). */
  component: string;
}

export interface HeadingDescriptionCheckOptions {
  /** The components whose `title` needs a `description` beside it; `Card` by default. */
  components?: readonly string[];
}
