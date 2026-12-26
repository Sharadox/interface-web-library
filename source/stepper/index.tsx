import { Icon } from "@sharadox/icon-web-library/icon";
import { classNames } from "@sharadox/web-library/class-name";
import styles from "./index.module.scss";
import type { StepperProperties } from "@sharadox/interface-web-library/stepper/type";

/**
 * The steps of something, in order: finished ones checked, the current one marked (`aria-current="step"`), the
 * upcoming ones soft, joined by a line that fills as they finish. Side by side, or one under another when asked or
 * when narrower than 560 px. With `onStepSelect`, finished steps are buttons.
 *
 * @example
 * <Stepper label="Job Progress" current="accepted" steps={[{ key: "quoted", label: "Quoted" }, { key: "accepted", label: "Accepted" }]} />
 */
export function Stepper({
  label,
  steps,
  current,
  orientation = "horizontal",
  onStepSelect,
  className,
}: StepperProperties) {
  const currentIndex = typeof current === "number" ? current : steps.findIndex((step) => step.key === current);
  return (
    <div data-orientation={orientation} className={classNames(styles.stepper, styles[orientation], className)}>
      <ol role="list" aria-label={label} className={styles.list}>
        {steps.map((step, index) => {
          const state =
            currentIndex < 0 || index > currentIndex ? "upcoming" : index < currentIndex ? "finished" : "current";
          const content = (
            <>
              <span data-part="marker" className={styles.marker} aria-hidden="true">
                {state === "finished" ? <Icon name="check" /> : index + 1}
              </span>
              <span className={styles.text}>
                <span className={styles.label}>{step.label}</span>
                {step.description && <span className={styles.description}>{step.description}</span>}
              </span>
            </>
          );
          return (
            <li
              key={step.key}
              data-state={state}
              aria-current={state === "current" ? "step" : undefined}
              className={classNames(styles.step, styles[state])}
            >
              {state === "finished" && onStepSelect ? (
                <button type="button" className={styles.content} onClick={() => onStepSelect(step.key, index)}>
                  {content}
                </button>
              ) : (
                <span className={styles.content}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
