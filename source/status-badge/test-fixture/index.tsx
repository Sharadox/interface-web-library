import { StatusBadge } from "@sharadox/interface-web-library/status-badge";

/** Every tone, with a dot and with an icon, and a long state that must not break a narrow screen. */
export default function StatusBadgeFixture() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      <StatusBadge>Draft</StatusBadge>
      <StatusBadge tone="accent">Featured</StatusBadge>
      <StatusBadge tone="info">Accepted</StatusBadge>
      <StatusBadge tone="planned">Booked</StatusBadge>
      <StatusBadge tone="progress">In Progress</StatusBadge>
      <StatusBadge tone="success">Paid</StatusBadge>
      <StatusBadge tone="warning" icon="clock">
        Waiting for Material
      </StatusBadge>
      <StatusBadge tone="danger" icon="warning">
        Overdue
      </StatusBadge>
      <StatusBadge tone="warning">Waiting for Your Approval of the Fabric Sample Sent on Monday</StatusBadge>
    </div>
  );
}
