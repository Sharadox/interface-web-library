import { useState } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { Dialog } from "@sharadox/interface-web-library/dialog";
import { useToast } from "@sharadox/interface-web-library/toast";

/** A dialog whose Save is refused: its notification must show above the dialog and its backdrop. */
export default function ToastFixture() {
  const { notify } = useToast();
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button look="secondary" onClick={() => setOpen(true)}>
        Add Item
      </Button>
      <Button look="secondary" onClick={() => notify("Saved.")}>
        Notify
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add Item" closeLabel="Close">
        <p>A curtain, 3 m wide.</p>
        <Button look="primary" onClick={() => notify("That price isn't valid: type an amount, like 12.50.", "error")}>
          Save
        </Button>
      </Dialog>
    </>
  );
}
