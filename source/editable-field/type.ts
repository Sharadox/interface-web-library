import type { ReactNode } from "react";
import type { IconName } from "@sharadox/icon-web-library/icon/type";

/** The words of an editable panel's buttons and notices, in the reader's language. */
export interface EditablePanelWords {
  /** "Edit". */
  edit: string;
  /** "Save". */
  save: string;
  /** "Cancel". */
  cancel: string;
  /** "Saving…", beside the value and on Save while it saves. */
  saving: string;
  /** "Saved.", the notification once saved. */
  saved: string;
}

/** What the Edit button is given, to draw it (the interface's secondary `Button` unless `editButton` draws another). */
export interface EditButtonProperties {
  look: "secondary";
  icon: IconName;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}

export interface EditablePanelProperties {
  /** The words of its buttons and notices. */
  words: EditablePanelWords;
  /** What the panel shows, its heading ("Name"). */
  label: string;
  /** The value as it is, read-only (a string, or an element that keeps its identity until the value changes). */
  view: ReactNode;
  /**
   * The value as it will be, from the form: shown at once on Save, marked as saving, until the page's new value
   * arrives. Without it, the form waits with a loader.
   */
  preview?: (form: FormData) => ReactNode;
  /**
   * The form's fields while editing (named inputs). As a function, it gets what was last saved (until the page has
   * the new value), so editing again starts from it: `defaultValue={saved?.get("name") ?? name}`, and `errorOn`, the
   * refusal placed on a field (`refusalField`), to show on it: `error={errorOn("name")}`.
   */
  fields: ReactNode | ((saved: FormData | null, errorOn: (field: string) => string | null) => ReactNode);
  /**
   * The field a refusal is about (its `name`), or null for one about no field. A refusal on a field shows there only
   * (the fields show it, through `errorOn` or their own state); any other shows under the form. Either way a
   * notification says it too. Without it, every refusal shows under the form.
   */
  refusalField?: (refusal: string) => string | null;
  /** False while the value is still on its way: Edit waits (true by default). */
  ready?: boolean;
  /** A line under the value in read mode (what it's for). */
  note?: ReactNode;
  /**
   * Saves the form: an error to show (on its field, `refusalField`, or under the form, and as a notification), or
   * null when saved (then a notification says so and the panel shows the new value).
   */
  onSave: (form: FormData) => Promise<string | null>;
  /** The Edit button's words, when not the words' `edit` ("Add", "Change"). */
  editLabel?: string;
  /** Draws the Edit button another way (one disabled up front when the account may not edit, with why). */
  editButton?: (properties: EditButtonProperties) => ReactNode;
  /** Something beside Edit in read mode (a Remove button). */
  extra?: ReactNode;
  /**
   * A card of several values ("Dates and Priority"): `label` is its title, on one line with Edit, `note` says what it
   * is under them, and the values follow. A single value's label above it, Edit beside, unless told.
   */
  titled?: boolean;
}
