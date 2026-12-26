import type { IdentifierWords } from "@sharadox/interface-web-library/identifier-words/type";

/** The words under a name, exactly or else without regard to case (identifiers are unique without regard to case). */
const lookUp = (words: IdentifierWords, name: string): string | undefined => {
  if (words[name] !== undefined) return words[name];
  const lower = name.toLowerCase();
  return Object.entries(words).find(([entry]) => entry.toLowerCase() === lower)?.[1];
};

/**
 * The words of an identifier (the database keeps no display text, only identifiers): `"<application
 * identifier>.<identifier>"` first, then `"<identifier>"`, each without regard to case, else the identifier itself
 * (never blank).
 *
 * @example
 * identifierWord({ "shop.order-refund": "Refund an Order" }, "order-refund", "shop"); // "Refund an Order"
 */
export function identifierWord(words: IdentifierWords, identifier: string, applicationIdentifier?: string): string {
  return (
    (applicationIdentifier !== undefined ? lookUp(words, `${applicationIdentifier}.${identifier}`) : undefined) ??
    lookUp(words, identifier) ??
    identifier
  );
}
