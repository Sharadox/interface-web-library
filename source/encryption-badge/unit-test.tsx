// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { ICON_PATHS } from "@sharadox/icon-web-library/icon-path";
import { EncryptionBadge } from "@sharadox/interface-web-library/encryption-badge";
import { ENCRYPTION_BADGE_WORDS } from "@sharadox/interface-web-library/encryption-badge-words";

afterEach(cleanup);

const words = ENCRYPTION_BADGE_WORDS.en;

/** The icon a badge draws, by comparing its path with the icon library's. */
const iconOf = (element: Element) => {
  const drawn = element.querySelector("svg path")?.getAttribute("d");
  return Object.entries(ICON_PATHS).find(([, paths]) => (Object.values(paths) as string[]).includes(drawn!))?.[0];
};

test("end to end: its words name it, a shield with a lock, and its sentence describes it", () => {
  render(<EncryptionBadge kind="end-to-end" words={words} />);
  const badge = screen.getByRole("button", { name: "End-to-End Encrypted" });
  expect(badge.textContent).toBe("End-to-End Encrypted");
  expect(iconOf(badge)).toBe("shield-lock");
  const tip = document.getElementById(badge.getAttribute("aria-describedby")!)!;
  expect(tip.textContent).toBe("Only you and the people you share it with can read this. Sharadox can't.");
  expect(badge.closest("[data-encryption]")!.getAttribute("data-encryption")).toBe("end-to-end");
});

test("on our servers: a lock, and what the server does with it", () => {
  render(<EncryptionBadge kind="server" words={words} />);
  const badge = screen.getByRole("button", { name: "Encrypted on Our Servers" });
  expect(iconOf(badge)).toBe("lock");
  expect(document.getElementById(badge.getAttribute("aria-describedby")!)!.textContent).toBe(
    "Stored encrypted. Our server opens it only when it needs to, for example to send you a code.",
  );
});

test("not encrypted: an open lock, and always its reason in the tip", () => {
  render(
    <EncryptionBadge kind="none" reason="Event times stay readable so we can send your reminders." words={words} />,
  );
  const badge = screen.getByRole("button", { name: "Not Encrypted" });
  expect(iconOf(badge)).toBe("lock-open");
  expect(document.getElementById(badge.getAttribute("aria-describedby")!)!.textContent).toBe(
    "Event times stay readable so we can send your reminders.",
  );
});

test("the tip opens by keyboard focus, and the kinds differ in words and icon, never in color alone", () => {
  render(<EncryptionBadge kind="server" words={ENCRYPTION_BADGE_WORDS.pt} />);
  const badge = screen.getByRole("button", { name: "Encriptado nos Nossos Servidores" });
  fireEvent.focus(badge);
  expect(screen.getByRole("tooltip").textContent).toContain("O nosso servidor");
});

test("compact: only the icon shows, its words still its name and the sentence its tip", () => {
  render(<EncryptionBadge kind="end-to-end" words={words} compact className="beside" />);
  const badge = screen.getByRole("button", { name: "End-to-End Encrypted" });
  expect(badge.textContent).toBe("");
  expect(iconOf(badge)).toBe("shield-lock");
  expect(badge.getAttribute("aria-describedby")).toBeTruthy();
  expect(badge.querySelector(".beside")).not.toBeNull();
});

test("the types ask for a reason when it is not encrypted, and refuse one otherwise", () => {
  // @ts-expect-error A badge saying Not Encrypted always says why.
  void (<EncryptionBadge kind="none" words={words} />);
  // @ts-expect-error Only Not Encrypted has a reason.
  void (<EncryptionBadge kind="server" reason="Why?" words={words} />);
});
