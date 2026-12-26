import { Button } from "@sharadox/interface-web-library/button";
import { EmptyState } from "@sharadox/interface-web-library/empty-state";
import { Section, SectionAction } from "@sharadox/interface-web-library/section";

/**
 * A section with its Add in the heading's row, holding two sub-sections: one whose Add is drawn inside its content
 * (moved to its row), one empty (its empty state bare and centered).
 */
export default function SectionFixture() {
  return (
    <Section
      id="payments"
      title="Payments"
      description="What the client was asked to pay, what they paid, and what is still owed."
      action={
        <Button look="secondary" icon="plus">
          Add Approval
        </Button>
      }
    >
      <Section title="Payment Requests" description="Each request with its due date and the ways to pay." level={3}>
        <div>
          <SectionAction>
            <Button look="secondary" icon="plus">
              Add Request
            </Button>
          </SectionAction>
          <p>Payment Request 2027/1 · €1,195.81</p>
        </div>
      </Section>
      <Section title="Payments" description="Money received, however it was paid." level={3}>
        <EmptyState compact title="No Payments Yet" description="Payments show here once received." />
      </Section>
    </Section>
  );
}
