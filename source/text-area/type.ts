import type { TextareaHTMLAttributes } from "react";

export interface TextAreaProperties extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  /** A tip beside the label (a question mark), with the words of its button. */
  tip?: { text: string; label: string };
  /** A line under the field. */
  hint?: string;
  /** What's wrong with the value; marks the field invalid. */
  error?: string | null;
}
