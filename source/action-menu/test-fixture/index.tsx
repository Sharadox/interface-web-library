import { ActionMenu } from "@sharadox/interface-web-library/action-menu";

/** A "more" button at the end of a line, its menu opening under it without leaving the screen. */
export default function ActionMenuFixture() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 220 }}>
      <span>Job 12 · Ana Silva</span>
      <ActionMenu
        label="More for Job 12"
        items={[
          { key: "open", label: "Open", icon: "chevron-right", onSelect: () => {} },
          { key: "copy", label: "Copy Number", icon: "copy", disabled: true, onSelect: () => {} },
          { key: "delete", label: "Delete", icon: "trash", tone: "danger", onSelect: () => {} },
        ]}
      />
    </div>
  );
}
