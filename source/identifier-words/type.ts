/**
 * The words of identifiers (the database keeps no display text, only identifiers) in the reader's language, from the
 * application's own internationalization: `"<application identifier>.<identifier>"` or `"<identifier>"` → its words.
 */
export type IdentifierWords = Readonly<Record<string, string>>;
