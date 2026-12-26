/**
 * Fits a group of buttons (`ButtonGroup`, marked `data-button-group`) to its room, run in the browser: their words
 * shown first, and when they don't fit, the buttons with an icon (`data-button-icon`) show only it
 * (`data-fit="icon"`), their words still their names. They don't fit when the group or any button in it holds more
 * than its width (a button's words never wrap), or, unless the group may take several rows (`data-wrap`), when its
 * buttons no longer share one row. Answers whether the words didn't fit.
 *
 * @example
 * new ResizeObserver(() => fitButtons(group)).observe(group);
 */
export function fitButtons(group: HTMLElement): boolean {
  group.removeAttribute("data-fit");
  const cut = (element: Element) => element.scrollWidth > element.clientWidth + 1;
  // Its parts that show (a tip aside): one starting under the first one's bottom took another row.
  const [first, ...others] = Array.from(group.children)
    .filter((part) => part.getAttribute("role") !== "tooltip")
    .map((part) => part.getBoundingClientRect())
    .filter((box) => box.height > 0);
  const stacked = !group.hasAttribute("data-wrap") && others.some((box) => box.top >= first!.bottom - 1);
  const tooNarrow = stacked || cut(group) || Array.from(group.querySelectorAll("button, a")).some(cut);
  if (tooNarrow && group.querySelector("[data-button-icon]")) group.setAttribute("data-fit", "icon");
  return tooNarrow;
}
