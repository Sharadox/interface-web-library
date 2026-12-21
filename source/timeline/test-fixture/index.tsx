import { Timeline } from "@sharadox/interface-web-library/timeline";

/** A job's history: tones, icons, details, a long line and an event without a time. */
export default function TimelineFixture() {
  return (
    <Timeline
      label="History"
      items={[
        { key: "1", title: "Quotation Sent", time: "2026-12-01T10:00:00Z", timeText: "1 Dec 2026, 10:00" },
        {
          key: "2",
          title: "Quotation Accepted",
          time: "2026-12-02T09:30:00Z",
          timeText: "2 Dec 2026, 09:30",
          description: "Accepted by Ana Silva, with the terms of 1 December 2026.",
          icon: "check",
          tone: "success",
        },
        {
          key: "3",
          title: "Waiting for Fabric From the Supplier",
          time: "2026-12-03T08:00:00Z",
          timeText: "3 Dec 2026, 08:00",
          icon: "truck",
          tone: "warning",
        },
        { key: "4", title: "Upholstery Started", tone: "accent" },
        { key: "5", title: "Deposit Refused by the Bank", icon: "warning", tone: "danger" },
      ]}
    />
  );
}
