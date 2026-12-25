"use client";
import { Button } from "@sharadox/interface-web-library/button";
import { Card } from "@sharadox/interface-web-library/card";
import { DetailPanel } from "@sharadox/interface-web-library/detail-panel";
import { StatusBadge } from "@sharadox/interface-web-library/status-badge";

/** A job's detail: back to Jobs, its number and state, two actions in sight and the rest in More, six tabs. */
export default function DetailPanelFixture() {
  const tab = (value: string, label: string, count?: number) => ({
    value,
    label,
    ...(count === undefined ? {} : { count }),
    panel: (
      <Card title={label} description={`What the job's ${label.toLowerCase()} are.`}>
        Everything about the job&apos;s {label.toLowerCase()}, one click away.
      </Card>
    ),
  });
  return (
    <DetailPanel
      back={{ href: "#job", label: "Jobs" }}
      eyebrow="Job"
      title="1012 · Reupholster the living room's Chesterfield sofa and two armchairs in emerald green velvet, with brass nails and new springs"
      description="One piece of work for a client, from the quotation to the delivery."
      status={<StatusBadge tone="accent">In Progress</StatusBadge>}
      meta={<span>Bruno Costa · Sofa Upholstery</span>}
      actions={
        <>
          <Button look="secondary" icon="plus">
            Add Task
          </Button>
          <Button>Mark as Delivered</Button>
        </>
      }
      more={{
        label: "More for Job 2026/12",
        items: [
          { key: "address", label: "Change Address", icon: "pencil", onSelect: () => {} },
          { key: "cancel", label: "Cancel Job", icon: "close", tone: "danger", onSelect: () => {} },
        ],
      }}
      tabsLabel="Job 2026/12"
      hash={false}
      tabs={[
        tab("overview", "Overview"),
        tab("tasks", "Tasks", 5),
        tab("materials", "Materials", 3),
        tab("money", "Money"),
        tab("notes", "Notes", 2),
        tab("history", "History"),
      ]}
    />
  );
}
