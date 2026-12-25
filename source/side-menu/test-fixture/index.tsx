import { SideMenu } from "@sharadox/interface-web-library/side-menu";
import type { SideMenuGroup } from "@sharadox/interface-web-library/side-menu/type";

const WORDS = { collapse: "Collapse the Menu", expand: "Expand the Menu" };
const GROUPS: SideMenuGroup[] = [
  {
    key: "work",
    label: "Work",
    items: [
      { key: "home", label: "Home", href: "#home", icon: "home" },
      { key: "job", label: "Jobs", href: "#job", icon: "wrench", current: true, count: 4 },
      { key: "schedule", label: "Schedule", href: "#schedule", icon: "calendar" },
    ],
  },
  {
    key: "client",
    label: "Clients",
    items: [
      { key: "lead", label: "Leads", href: "#lead", icon: "user", count: 12 },
      { key: "client", label: "Clients and Suppliers", href: "#client", icon: "users" },
    ],
  },
  { key: "money", label: "Money", items: [{ key: "finance", label: "Finance", href: "#finance", icon: "euro" }] },
];

/** The menu unfolded, folded to its icons, and in a phone's full-screen look, side by side. */
export default function SideMenuFixture() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 32 }}>
      <SideMenu label="Areas" groups={GROUPS} words={WORDS} />
      <SideMenu label="Folded Areas" groups={GROUPS} words={WORDS} defaultCollapsed />
      <div style={{ flex: "1 1 240px", minWidth: 0 }}>
        <SideMenu label="Phone Areas" groups={GROUPS} words={WORDS} look="full" />
      </div>
    </div>
  );
}
