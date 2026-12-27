import { EncryptionBadge } from "@sharadox/interface-web-library/encryption-badge";
import { ENCRYPTION_BADGE_WORDS } from "@sharadox/interface-web-library/encryption-badge-words";

const REASON = "Event times stay readable so we can send your reminders.";

/** The three badges as pills in both languages, then compact, as beside a field. */
export default function EncryptionBadgeFixture() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
      {(["en", "pt"] as const).map((locale) => (
        <div key={locale} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <EncryptionBadge kind="end-to-end" words={ENCRYPTION_BADGE_WORDS[locale]} />
          <EncryptionBadge kind="server" words={ENCRYPTION_BADGE_WORDS[locale]} />
          <EncryptionBadge kind="none" reason={REASON} words={ENCRYPTION_BADGE_WORDS[locale]} />
        </div>
      ))}
      <div style={{ display: "flex", gap: 8 }}>
        <EncryptionBadge kind="end-to-end" words={ENCRYPTION_BADGE_WORDS.en} compact />
        <EncryptionBadge kind="server" words={ENCRYPTION_BADGE_WORDS.en} compact />
        <EncryptionBadge kind="none" reason={REASON} words={ENCRYPTION_BADGE_WORDS.en} compact />
      </div>
    </div>
  );
}
