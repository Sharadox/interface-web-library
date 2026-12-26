/** One step: its key, its words (Title Case) and an optional line under them (a date). */
export interface StepItem {
  key: string;
  label: string;
  description?: string;
}

export interface StepperProperties {
  /** What the steps are of, read aloud ("Job Progress"). */
  label: string;
  steps: readonly StepItem[];
  /** The step being done: its key or its index. Those before it are finished, those after it upcoming. */
  current: string | number;
  /** `horizontal` (the default, vertical anyway when narrower than 560 px) or `vertical`. */
  orientation?: "horizontal" | "vertical";
  /** Makes the finished steps buttons that open what was done (its key and index). */
  onStepSelect?: (key: string, index: number) => void;
  className?: string;
}
