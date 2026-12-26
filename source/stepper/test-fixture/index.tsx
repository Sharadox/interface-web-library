import { Stepper } from "@sharadox/interface-web-library/stepper";

const STEPS = [
  { key: "quoted", label: "Quoted", description: "3 March" },
  { key: "accepted", label: "Accepted", description: "5 March" },
  { key: "in-progress", label: "In Progress" },
  { key: "ready", label: "Ready for Delivery" },
  { key: "delivered", label: "Delivered" },
];

/** A job's steps side by side (one under another on a phone), and the same steps always vertical, at the start. */
export default function StepperFixture() {
  return (
    <>
      <Stepper label="Job Progress" steps={STEPS} current="in-progress" onStepSelect={() => {}} />
      <Stepper label="Quotation" steps={STEPS.slice(0, 3)} current={0} orientation="vertical" />
    </>
  );
}
