import { CopyButton } from "@sharadox/interface-web-library/copy-button";

/** A copy button where its words fit, and one in a narrow row beside a long value (as on a phone's identifier card). */
export default function CopyButtonFixture() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
      <CopyButton value="ana-silva" label="Copy Identifier" copiedLabel="Copied" />
      <div style={{ display: "flex", alignItems: "center", gap: 12, width: 220 }}>
        <code style={{ flex: "1 1 auto", minWidth: 0, overflowWrap: "anywhere" }}>
          0193f0a0-0000-7000-8000-0000000000a1
        </code>
        <CopyButton value="0193f0a0-0000-7000-8000-0000000000a1" label="Copy Identifier" copiedLabel="Copied" />
      </div>
    </div>
  );
}
