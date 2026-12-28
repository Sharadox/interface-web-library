import { Button } from "@sharadox/interface-web-library/button";

/**
 * Every look, each with its icon, as a page shows them side by side, and a secondary one whose menu is open; then
 * buttons without an icon in rows narrower than their words, as an application lays a task's actions out (sharing the
 * row equally, `flex: 1 1 0`), a full-width button with an arrow, and a button with an icon outside a `ButtonGroup`
 * (nothing there shows its icon alone): their words stay whole.
 */
export default function ButtonFixture() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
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
      <div aria-label="Task" role="group" style={{ display: "flex", flexWrap: "wrap", gap: 8, width: 220 }}>
        {(["Start", "Hold", "Finish"] as const).map((words, index) => (
          <Button key={words} look={index === 0 ? "primary" : "secondary"} style={{ flex: "1 1 0" }}>
            {words}
          </Button>
        ))}
      </div>
      <div aria-label="Material" role="group" style={{ display: "flex", flexWrap: "wrap", width: 300 }}>
        <Button look="secondary" arrow>
          Show on Map of Shelves
        </Button>
      </div>
      <div aria-label="Passkey" role="group" style={{ display: "flex", justifyContent: "center", width: 260 }}>
        <Button icon="key">Sign In With a Passkey</Button>
      </div>
    </div>
  );
}
