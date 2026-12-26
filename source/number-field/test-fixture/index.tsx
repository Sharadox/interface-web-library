import { NumberField } from "@sharadox/interface-web-library/number-field";

const WORDS = { decrease: "Decrease", increase: "Increase" };

/** A quantity, a price with its unit before, a percentage at its limit, an error and a disabled one. */
export default function NumberFieldFixture() {
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
      <NumberField label="Quantity" words={WORDS} defaultValue={2} min={0} hint="Pieces of this item." />
      <NumberField label="Base Price" words={WORDS} defaultValue={1250.5} step={0.01} prefix="€" locale="pt" />
      <NumberField label="Discount" words={WORDS} defaultValue={100} min={0} max={100} suffix="%" />
      <NumberField label="Fabric" words={WORDS} defaultValue={3.5} step={0.5} suffix="m" error="Only 2 m in stock." />
      <NumberField label="Hours" words={WORDS} defaultValue={4} disabled stepper={false} />
    </div>
  );
}
