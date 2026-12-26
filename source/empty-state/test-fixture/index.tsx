import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";
import { EmptyState } from "@sharadox/interface-web-library/empty-state";

/** A full empty state with its action, and a compact one inside a card. */
export default function EmptyStateFixture() {
  return (
    <>
      <EmptyState
        icon="package"
        title="No Supplier Orders"
        description="Orders appear here once an accepted job needs material from a supplier."
        action={<Button icon="plus">Add Order</Button>}
      />
      <Card title="Payments" description={null}>
        <EmptyState compact icon="euro" title="Nothing Paid Yet" />
      </Card>
    </>
  );
}
