import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";
import { Select } from "@sharadox/interface-web-library/select";

const TYPES = ["Personal", "Shared", "Public", "Application", "Artificial Intelligence"].map((label) => ({
  value: label.toLowerCase(),
  label,
}));

/**
 * A card alone, one with an action beside it, one with two actions and a long text, one with a list at its bottom
 * (its options reach over the next card when open), and one for what can't be undone.
 */
export default function CardFixture() {
  return (
    <>
      <Card title="Name" description="How the company calls the client on every page.">
        Ana Silva
      </Card>
      <Card title="Email" description={null} action={<Button look="secondary">Edit</Button>}>
        ana.silva@example.com
      </Card>
      <Card
        title="Reupholster the Two-Seat Sofa in Velvet"
        description="Remove the old fabric, replace the foam of both seats and cover it again in the client's velvet."
        action={
          <>
            <Button look="secondary" icon="pause">
              Pause Task
            </Button>
            <Button icon="check">Mark as Finished</Button>
          </>
        }
      >
        Workshop · Bench 2
      </Card>
      <Card title="Type" description="Who may use this Access.">
        <Select label="Type" options={TYPES} defaultValue="personal" />
      </Card>
      <Card title="Delete Account" description={null} tone="danger" action={<Button look="secondary">Delete</Button>}>
        Every quotation and invoice stays with the company.
      </Card>
    </>
  );
}
