import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import type {
  HeadingDescriptionCheckOptions,
  UndescribedHeading,
} from "@sharadox/interface-web-library/heading-description-check/type";

/** Source files: `.tsx` and `.ts`, never tests, their fixtures, or anything else. */
const looked = (path: string) =>
  /\.tsx?$/.test(path) && !/(^|\/)(unit|end-to-end|benchmark)-test\./.test(path) && !path.includes("test-fixture/");

/** Every file under a folder, as paths from it. */
const filesOf = (folder: string): string[] =>
  readdirSync(folder, { recursive: true, encoding: "utf8" }).filter(looked).sort();

/**
 * The attributes of an element written from `start` (just after its name), at the top level only: what sits inside
 * braces or quotes is left out, so `=>` or `>` in an expression never ends it.
 */
function attributesOf(text: string, start: number): string {
  let depth = 0;
  let quote = "";
  let shown = "";
  for (let index = start; index < text.length; index += 1) {
    const character = text[index]!;
    if (quote) {
      if (character === "\\") index += 1;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }
    if (character === "{") {
      if (depth === 0) shown += "{}";
      depth += 1;
    } else if (character === "}") depth -= 1;
    else if (depth === 0) {
      if (character === ">") break;
      shown += character;
    }
  }
  return shown;
}

/**
 * The owner's rule for applications: every section, card and area has a short description under its title saying
 * what it is. This finds, in a folder's source (tests and their fixtures left out), every element of the given
 * components written with a `title` and no `description` (`description={null}` counts: a title that is the thing's
 * own name, a person or a warehouse, has nothing to explain). An element with a spread (`{...section}`) and no `title`
 * of its own is left to the type checker, as its title and description come from the spread. Use it in a unit test
 * that fails with the list.
 *
 * @example
 * expect(checkHeadingDescriptions("source", { components: ["Card", "AccountSection"] })).toEqual([]);
 */
export function checkHeadingDescriptions(
  folder: string,
  { components = ["Card"] }: HeadingDescriptionCheckOptions = {},
): UndescribedHeading[] {
  const element = new RegExp(`<(${components.join("|")})(?=[\\s/>])`, "g");
  const found: UndescribedHeading[] = [];
  for (const file of filesOf(folder)) {
    const text = readFileSync(join(folder, file), "utf8");
    for (const match of text.matchAll(element)) {
      const attributes = attributesOf(text, match.index + match[0].length);
      if (/(^|\s)title=/.test(attributes) && !/(^|\s)description=/.test(attributes))
        found.push({
          file: relative(folder, join(folder, file)),
          line: text.slice(0, match.index).split("\n").length,
          component: match[1]!,
        });
    }
  }
  return found;
}
