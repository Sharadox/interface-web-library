import { ActionMenu } from "@sharadox/interface-web-library/action-menu";
import { Button } from "@sharadox/interface-web-library/button";
import { ButtonGroup } from "@sharadox/interface-web-library/button-group";

/** A warehouse's buttons, in a box where their words fit and in one too narrow for them (icons only, with tips). */
export default function ButtonGroupFixture() {
  const buttons = (name: string) => (
    <ButtonGroup aria-label={name}>
      <Button look="secondary" icon="chevron-down">
        Show Locations
      </Button>
      <Button look="secondary" icon="qr-code" href="#labels" arrow={false}>
        Print Labels
      </Button>
      <ActionMenu label={`More for ${name}`} items={[{ key: "delete", label: "Delete", onSelect: () => {} }]} />
    </ButtonGroup>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
      <div style={{ width: "min(100%, 520px)" }}>{buttons("Showroom")}</div>
      <div style={{ width: 220 }}>{buttons("Workshop")}</div>
    </div>
  );
}
