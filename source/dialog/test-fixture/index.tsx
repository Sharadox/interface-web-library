import { Button } from "@sharadox/interface-web-library/button";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { Select } from "@sharadox/interface-web-library/select";
import { TextField } from "@sharadox/interface-web-library/text-field";

/**
 * An open dialog holding what tends to push a box wider: a field, a select whose chosen option's name is longer than the
 * dialog, and a wide table that scrolls inside its own box.
 */
export default function DialogFixture() {
  return (
    <Dialog open onClose={() => {}} title="Record Invoice-Receipt" closeLabel="Close">
      <TextField label="Number" name="number" defaultValue="FR 2027/14" />
      <form style={{ display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        <Select
          label="Order Line"
          defaultValue="line"
          options={[
            {
              value: "line",
              label: "Linen Fabric, Natural, Extra Wide (Automated Test) · 12.5 m waiting since Monday",
            },
          ]}
        />
      </form>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: 720 }}>
          <tbody>
            <tr>
              <td>Linen Fabric</td>
              <td>8 m</td>
              <td>€ 105.17</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Button look="primary">Record</Button>
    </Dialog>
  );
}
