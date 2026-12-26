import { Button } from "@sharadox/interface-web-library/button";

/** Every look, each with its icon, as a page shows them side by side, and a secondary one whose menu is open. */
export default function ButtonFixture() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      <Button look="primary" icon="check">
        Save
      </Button>
      <Button look="secondary">Cancel</Button>
      <Button look="plain">Read More</Button>
      <Button look="danger" icon="trash">
        Reset Test Data
      </Button>
      <Button look="secondary" icon="user" aria-expanded={true}>
        Account Menu
      </Button>
    </div>
  );
}
