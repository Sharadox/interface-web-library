/**
 * Fits a group of buttons (`ButtonGroup`, marked `data-button-group`) to its room, run in the browser: their words
 * shown first, and when they don't fit, the buttons with an icon (`data-button-icon`) show only it
 * (`data-fit="icon"` on the group and on each of them), their words still their names. They don't fit when the group holds more than its width, when
 * any button's words (`data-button-label`, or the whole button or link without one) are cut (they never wrap; a
 * decoration reaching past the button, like a glint crossing it on hover, never counts), or, unless the group may take several rows (`data-wrap`), when its
 * buttons no longer share one row. Only the group's own buttons count: those of a group nested in it (a `Card`'s action
 * that is itself a group) are that group's to fit. Answers whether the words didn't fit.
 *
 * @example
 * new ResizeObserver(() => fitButtons(group)).observe(group);
 */
export function fitButtons(group: HTMLElement): boolean {
  const own = (element: Element) => element.parentElement!.closest("[data-button-group]") === group;
  const icons = Array.from(group.querySelectorAll("[data-button-icon]")).filter(own);
  for (const element of [group, ...icons]) element.removeAttribute("data-fit");
  const cut = (element: Element) => element.scrollWidth > element.clientWidth + 1;
  // A button's words, not the button: its decorations (a glint crossing it on hover) reach past it without cutting.
  const cutWords = (button: Element) => cut(button.querySelector("[data-button-label]") ?? button);
  // Its parts that show (a tip aside): one starting under the first one's bottom took another row.
  const [first, ...others] = Array.from(group.children)
    .filter((part) => part.getAttribute("role") !== "tooltip")
    .map((part) => part.getBoundingClientRect())
    .filter((box) => box.height > 0);
  const stacked = !group.hasAttribute("data-wrap") && others.some((box) => box.top >= first!.bottom - 1);
  const tooNarrow = stacked || cut(group) || Array.from(group.querySelectorAll("button, a")).filter(own).some(cutWords);
  // The group and its own buttons with an icon: the buttons carry it, so a group nested in this one keeps its own.
  if (tooNarrow && icons.length) for (const element of [group, ...icons]) element.setAttribute("data-fit", "icon");
  return tooNarrow;
}
