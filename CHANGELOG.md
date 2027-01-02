# Changelog

What changed in each version of `@sharadox/interface-web-library`, newest first.

## 0.7.5

Documentation from its JSDoc: documentation.json, llms.txt and a short README, written by documentation-generate; a shorter agent guide.

## 0.7.4

A ButtonGroup fits only its own buttons: a group nested in another (a Card's action that is itself a group) no longer gets stuck showing icons alone after its room grows back (a narrowed then widened window, a full-page screenshot), as the outer group neither counts nor hides its buttons; the icon state is marked on each of the group's own buttons.

## 0.7.3

Buttons without an icon, and buttons with one outside a ButtonGroup, keep their words whole again in a row narrower than them (0.7.1 cut them, as START became ST); only a button with an icon in a ButtonGroup lets its words give way, so the group shows its icon alone.

## 0.7.2

time-web-library 0.6.0, so the products install one copy.

## 0.7.1

ButtonGroup measures each button's words, not the whole button, when fitting: a primary button's hover glint no longer turns a row to icons only when its words change under the pointer.

## 0.7.0

EncryptionBadge: End-to-End Encrypted, Encrypted on Our Servers and Not Encrypted (always with its reason), as a pill or compact, its sentence a keyboard-reachable tip; ENCRYPTION_BADGE_WORDS in English and Portuguese; Tip can show a badge instead of its question mark.

## 0.6.5

A button's icon size follows --interface-button-icon-size (16 px by default), a secondary button whose menu is open (aria-expanded) keeps its hover look, and a plain button takes a ref.

## 0.6.4

SectionAction hydrates as the server drew it: its Add moves into the heading row right after hydration, never during it (React's hydration error #418 on every page with one).

## 0.6.3

ButtonGroup's tip follows its button's words when they change while it shows (Show Locations becoming Hide Locations), as the accessible name does.

## 0.6.2

CopyButton's words never wrap (Copy Identifier wrapped on a 320 px phone), and it is marked like a button with an icon, so a ButtonGroup too narrow for it shows the icon alone.

## 0.6.1

Buttons never wrap their words: the new ButtonGroup (button-group, measured by button-fit's fitButtons) shows only the icons of its buttons, with a tip and their words still their names, when the words don't fit; Card's action, EditablePanel's buttons and DetailPanel's actions are one. The new useScrollFade (scroll-fade) fades the edge of a sideways-scrolling row with more past it; Tabs uses it. FilterBar takes `clearable={false}` for chips on by default (no Clear Filters that would change nothing).

## 0.6.0

Side menus (SideMenu: grouped, folding to icons with tips, remembered), search that opens anything (CommandSearch: Ctrl/Cmd+K), the detail of one thing (DetailPanel: heading, primary actions and More, tabs in the address), compact tables and columns of long text that wrap (DataTable density, wrap) and wide dialogs. A detail's title stays within two lines. StatusBadge's `info`, `planned` and `progress` tones tell accepted, booked and in-progress states apart. EditablePanel `titled`: a card of several values with its title and Edit on one line. Card `actionPlace="head"`: Add on the heading's line, over a list. Section and SectionAction: one heading style per level and one place for a section's Add, its heading row (moved there from deep in the content), full width under the line on phones. Then development's 0.5.12 (below) folded in. A section drawn as a Suspense fallback gets its Add in the heading row too.

## 0.5.13

On a phone a card's buttons take narrower sides, so two share the row even when a theme draws them wide.

## 0.5.12

A card's actions always share one row (beside the content, or full width under it), a card holding an open list rises above what follows it, and a switch can show a shorter label than its accessible name (shownLabel).

## 0.5.11

Every Card is marked data-card for browser checks; one group of actions per card (Delete goes beside an EditablePanel's Edit, as its extra).

## 0.5.10

A titled Card must say what it is: its description is required beside its title (null when the title is the thing's own name). New checkHeadingDescriptions (heading-description-check) finds titled sections and cards without a description, for applications' unit tests.

## 0.5.9

Notifications shown while a dialog is open now sit inside it, above the dialog and its backdrop, their close button working.

## 0.5.8

A list's Add with a value already listed asks the server instead of doing nothing; an editable panel's refusal shows once, on its field (refusalField) or under the form, and always as a notification; a card's action comes before its list on phones.

## 0.5.7

A Select is as wide as its box: a chosen option with a long name is cut short with an ellipsis instead of pushing its form, card or dialog wider (Record Arrival's dialog reached 742 px in 438 px).

## 0.5.6

NumberField sends a typed, pasted or filled-in number to onChange and the form at once, not only once the field is left (Add stayed disabled after a paste or autofill); a dialog test checks a dialog's content never reaches past its width.

## 0.5.5

Uses the newest development builds (web-library 0.12.1-development.75 and the libraries below it), so the Luis Pires Decor sites install one copy of each.

## 0.5.4

DataTable: a row that opens a stored file (/file/…) never prefetches it.

## 0.5.3

New theme value dangerText (--interface-danger-text, white by default): the words on a danger button, so a light danger color (Luis Pires Decor's coral) can keep WCAG AA contrast. A contrast test checks the danger button in both looks.

## 0.5.2

Card's action and EditablePanel's buttons go under the content on a card too narrow for both, instead of squeezing it; FilterBar's chips wrap onto lines (no more sideways scrolling) and FilterBar gains disabled. The visual tests fail on anything reaching past the screen's set width, and Card and EditablePanel have fixtures and visual tests.

## 0.5.1

`calendar-date` reads time zones with time-web-library's `zonedParts` and moves days with its `addDays` (re-exported as before), instead of copies of its own; its API is unchanged.

## 0.5.0

New pieces for applications: DataTable, ActionMenu, Tabs, Stepper, FilterBar, StatusBadge, ProgressBar, Timeline, EmptyState, NumberField, DateField, DateTimeField, DateRange, Calendar (with MonthGrid, DatePopup, DateTextInput, date-text and calendar-date), and a warning tone (theme value warning, $warning). The screen helpers move here from account-web-library: useScreenAction (its words now a property), useOptimisticList, readPage and the page types (kysely as an optional peer), usePagedList, PageSentinel, EditablePanel (its words and Edit button as properties) and identifierWord. Every piece has a fixture and Playwright visual tests (pnpm test:end-to-end), in two looks, on a desktop, a phone and at 320 px.

## 0.4.0

New: `TextArea`, the text field's twin for longer writing: the same label, tip, hint, error, border and focus, resized only in height, with the interface's thin scrollbar.

## 0.3.0

Buttons and cards wear the company's whole look: theme values for every button's shape, size and letters, the filled (primary), outlined (secondary, was quiet) and plain looks, a glint on hover and a gradient that slides across (`primaryBackgroundSize`), and cards' surface and edge lit by the pointer. A button with href is a link that looks the same (next/link, or the site's own link component), and an arrow after the words (its line weight from the theme) slides on hover (links have it by default). The outlined look is now `secondary` (`quiet` is gone).

## 0.2.1

A leaving dialog stops being modal at once, so the page behind works while it animates away. A checkbox's own input lies exactly over its drawn box, so clicking the box clicks the checkbox. The code boxes fit the width they are given, inside a grid or a flex column too (they no longer push a dialog wider).

## 0.2.0

New: `Select` (a custom, accessible select), `Checkbox` (drawn like the buttons), `SkeletonValue` (a skeleton for one value) and `Card`'s `action`, centered beside the content. Code boxes are square, spread over the width, and Backspace or Delete clears the box it is on. Dialogs leave with their opening animation backwards. Prefixes and suffixes are at least square. Font sizes are 12, 14, 16 or 24, with no line heights.

## 0.1.0

The first pieces, from the account screens of `@sharadox/account-web-library`, made neutral: `Button`, `Card`,
`CodeBoxes`, `CopyButton`, `Dialog`, `PendingMark`, `Skeleton`, `Switch`, `TextField`, `Tip`, `ToastProvider` and
`useToast`, and `InterfaceTheme` with the `style/interface` tokens and mixins.
