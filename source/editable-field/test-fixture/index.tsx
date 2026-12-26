import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";
import { EditablePanel } from "@sharadox/interface-web-library/editable-field";

const WORDS = { edit: "Edit", save: "Save", cancel: "Cancel", saving: "Saving…", saved: "Saved." };
const save = async () => null;

/** A short value with Edit, and a long one with a second button beside Edit and a note. */
export default function EditableFieldFixture() {
  return (
    <>
      <Card>
        <EditablePanel
          words={WORDS}
          label="Name"
          view="Ana Silva"
          fields={<input name="name" aria-label="Name" defaultValue="Ana Silva" />}
          onSave={save}
        />
      </Card>
      <Card>
        <EditablePanel
          words={WORDS}
          label="Delivery Address"
          view="Rua do Comércio 12, Rés do Chão Direito, 8135-000 Almancil"
          note="Where the van brings the finished pieces."
          fields={<input name="address" aria-label="Delivery Address" />}
          extra={
            <Button look="secondary" icon="trash">
              Remove
            </Button>
          }
          editLabel="Change Address"
          onSave={save}
        />
      </Card>
    </>
  );
}
