import { Button } from "@sharadox/interface-web-library/button";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { TextField } from "@sharadox/interface-web-library/text-field";

/** An open dialog holding what tends to push a box wider: a field, and a wide table that scrolls inside its own box. */
export default function DialogFixture() {
  return (
    <Dialog open onClose={() => {}} title="Record Invoice-Receipt" closeLabel="Close">
      <TextField label="Number" name="number" defaultValue="FR 2027/14" />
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
