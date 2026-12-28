import { useState } from "react";
import { ActionMenu } from "@sharadox/interface-web-library/action-menu";
import { Button } from "@sharadox/interface-web-library/button";
import { ButtonGroup } from "@sharadox/interface-web-library/button-group";

/** A primary button whose words grow on a click (while the pointer is on it), still fitting its box. */
function UnlockButton() {
  const [waiting, setWaiting] = useState(false);
  return (
    <ButtonGroup aria-label="Unlock">
      <Button icon="lock-open" onClick={() => setWaiting(true)}>
        {waiting ? "Waiting for Your Device…" : "Unlock With a Passkey"}
      </Button>
    </ButtonGroup>
  );
}

/**
 * A warehouse's buttons, in a box where their words fit and in one too narrow for them (icons only, with tips), and
 * a primary button, as wide as its words, whose longer words still fit; and a warehouse's buttons in a group nested in
 * another (as a `Card` puts its `action` in one), across the page's width.
 */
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
      <UnlockButton />
      <div style={{ display: "flex", justifyContent: "flex-end", width: "100%" }}>
        <ButtonGroup aria-label="Card Action">{buttons("Office")}</ButtonGroup>
      </div>
    </div>
  );
}
