import type { HTMLAttributes } from "react";

/**
 * How a piece of data is kept: `end-to-end` (only the person and those they share it with can read it), `server`
 * (encrypted on the servers, which open it to do their work) or `none` (stored readable, always for a stated reason).
 */
export type EncryptionKind = "end-to-end" | "server" | "none";

/** The badges' words, in the reader's language and Title Case (`ENCRYPTION_BADGE_WORDS` has English and Portuguese). */
export interface EncryptionBadgeWords {
  /** "End-to-End Encrypted". */
  endToEnd: string;
  /** "Only you and the people you share it with can read this. Sharadox can't." */
  endToEndTip: string;
  /** "Encrypted on Our Servers". */
  server: string;
  /** "Stored encrypted. Our server opens it only when it needs to, for example to send you a code." */
  serverTip: string;
  /** "Not Encrypted" (its tip is each badge's own reason). */
  none: string;
}

interface EncryptionBadgeCommonProperties extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  words: EncryptionBadgeWords;
  /** Only the icon (beside a field), its words still its accessible name and in its tip; the full pill otherwise. */
  compact?: boolean;
}

/** An encrypted kind: its tip is the words' sentence, and it takes no reason. */
interface EncryptedBadgeProperties extends EncryptionBadgeCommonProperties {
  kind: "end-to-end" | "server";
  reason?: never;
}

/** Not encrypted: always with its reason, shown in its tip ("Event times stay readable so we can send your reminders."). */
interface UnencryptedBadgeProperties extends EncryptionBadgeCommonProperties {
  kind: "none";
  reason: string;
}

export type EncryptionBadgeProperties = EncryptedBadgeProperties | UnencryptedBadgeProperties;
