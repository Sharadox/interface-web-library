import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";

/** A card alone, one with an action beside it, one with two actions and a long text, and one for what can't be undone. */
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
            <Button look="secondary">Pause Task</Button>
            <Button>Mark as Finished</Button>
          </>
        }
      >
        Workshop · Bench 2
      </Card>
      <Card title="Delete Account" description={null} tone="danger" action={<Button look="secondary">Delete</Button>}>
        Every quotation and invoice stays with the company.
      </Card>
    </>
  );
}
