import { expect, test } from "vitest";
import { identifierWord } from "@sharadox/interface-web-library/identifier-words";

test("an identifier's words: the Application's own first, then the identifier's alone, else the identifier itself", () => {
  const words = { "shop.order-refund": "Refund an Order", spam: "No Spam", "Shop.Write Posts": "Write Posts" };
  expect(identifierWord(words, "order-refund", "shop")).toBe("Refund an Order");
  expect(identifierWord(words, "spam", "shop")).toBe("No Spam");
  expect(identifierWord(words, "spam")).toBe("No Spam");
  expect(identifierWord(words, "unknown-identifier", "shop")).toBe("unknown-identifier");
});

test("identifiers match their words without regard to case, as they are unique", () => {
  const words = { "Shop.Write Posts": "Write a Post", SPAM: "No Spam" };
  expect(identifierWord(words, "write posts", "shop")).toBe("Write a Post");
  expect(identifierWord(words, "Spam")).toBe("No Spam");
});
