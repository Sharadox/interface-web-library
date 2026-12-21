import { ProgressBar } from "@sharadox/interface-web-library/progress-bar";

/** Progress in words, in every tone, a hidden label, nothing yet and full. */
export default function ProgressBarFixture() {
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <ProgressBar label="Tasks Done" value={3} max={8} valueText="3 of 8" />
      <ProgressBar label="Paid" value={50} tone="success" />
      <ProgressBar label="Time Used" value={90} tone="warning" />
      <ProgressBar label="Over Budget" value={100} tone="danger" valueText="112%" />
      <ProgressBar label="Not Started" value={0} tone="neutral" />
      <ProgressBar label="Hidden Label" value={66} hideLabel />
    </div>
  );
}
