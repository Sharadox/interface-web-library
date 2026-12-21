import { StatusBadge } from "@sharadox/interface-web-library/status-badge";
import { Tabs } from "@sharadox/interface-web-library/tabs";

/** Tabs with counts and a badge over their panels, and many links as an area menu, too wide for a phone. */
export default function TabsFixture() {
  return (
    <>
      <Tabs
        label="Job"
        defaultValue="tasks"
        tabs={[
          { value: "items", label: "Items", count: 3, panel: <p style={{ margin: 0 }}>Three items.</p> },
          {
            value: "tasks",
            label: "Tasks",
            badge: <StatusBadge tone="warning">2 Waiting</StatusBadge>,
            panel: <p style={{ margin: 0 }}>Cutting, then sewing, then upholstery.</p>,
          },
          { value: "files", label: "Files", panel: <p style={{ margin: 0 }}>No files yet.</p> },
        ]}
      />
      <Tabs
        label="Areas"
        value="job"
        tabs={["Feed", "Jobs", "Clients", "Leads", "Schedule", "Stock", "Finance", "Referrals", "Reports"].map(
          (label) => ({
            value: label === "Jobs" ? "job" : label.toLowerCase(),
            label,
            href: `#${label.toLowerCase()}`,
            ...(label === "Jobs" ? { count: 12 } : {}),
          }),
        )}
      />
    </>
  );
}
