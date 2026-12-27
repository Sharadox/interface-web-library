"use client";
import { classNames } from "@sharadox/web-library/class-name";
import { StatusBadge } from "@sharadox/interface-web-library/status-badge";
import { Tip } from "@sharadox/interface-web-library/tip";
import styles from "./index.module.scss";
import type { IconName } from "@sharadox/icon-web-library/icon/type";
import type { StatusTone } from "@sharadox/interface-web-library/status-badge/type";
import type { EncryptionBadgeProperties, EncryptionKind } from "@sharadox/interface-web-library/encryption-badge/type";

const LOOKS: Record<EncryptionKind, { icon: IconName; tone: StatusTone }> = {
  "end-to-end": { icon: "shield-lock", tone: "success" },
  server: { icon: "lock", tone: "info" },
  none: { icon: "lock-open", tone: "neutral" },
};

/**
 * Says how a piece of data is kept, the same in every product: End-to-End Encrypted (a shield with a lock), Encrypted
 * on Our Servers (a lock) or Not Encrypted (an open lock, always with its reason). A status badge in a button: its
 * words are its name, and its sentence is a tip that opens on hover, keyboard focus or a tap and describes it to
 * screen readers. `compact` shows only the icon, for beside a field; the full pill suits cards and forms.
 *
 * @example
 * <EncryptionBadge kind="end-to-end" words={ENCRYPTION_BADGE_WORDS.en} />
 * <EncryptionBadge kind="none" reason="Event times stay readable so we can send your reminders." words={words} compact />
 */
export function EncryptionBadge({
  kind,
  words,
  reason,
  compact = false,
  className,
  ...span
}: EncryptionBadgeProperties) {
  const { icon, tone } = LOOKS[kind];
  const [label, tip] =
    kind === "end-to-end"
      ? [words.endToEnd, words.endToEndTip]
      : kind === "server"
        ? [words.server, words.serverTip]
        : [words.none, reason!];
  return (
    <span data-encryption={kind} className={styles.encryption}>
      <Tip label={label} text={tip}>
        <StatusBadge {...span} tone={tone} icon={icon} className={classNames(compact && styles.compact, className)}>
          {compact ? null : label}
        </StatusBadge>
      </Tip>
    </span>
  );
}
