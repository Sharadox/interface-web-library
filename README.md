# @sharadox/interface-web-library

Accessible, themable interface pieces for web applications: buttons, cards, dialogs, one-time code boxes, switches,
text fields with prefixes, text areas, number fields, tips, copy buttons, skeletons, notifications, status badges, encryption badges,
progress bars, timelines and empty states, and the screen helpers applications are made with (actions answered by a
notification, optimistic lists, lists a page at a time, editable panels). React 19, no global stylesheet: each piece
ships its own CSS module, and an application dresses them all in its look with `InterfaceTheme`.

Every piece follows the same rules: anything pending shows a loader where it happens, a change shows at once and goes
back if it fails, dialogs sit in the middle of the screen, fields keep prefixes and suffixes as their own sections,
anything copyable has a copy button, loading placeholders look like what is coming, and scrollbars are thin and styled.
Nothing is in any language: every word comes in as a property.

## Install

```sh
pnpm add @sharadox/interface-web-library
```

Next.js (or any bundler that handles CSS modules) is enough; icons come from `@sharadox/icon-web-library`.

## Look: `interface-theme`

`InterfaceTheme({ theme, className? })` sets `--interface-*` custom properties on a wrapper, which every piece reads;
anything left out keeps its plain default. `interfaceThemeStyle(theme)` gives the same properties as a style object.

| Value                                                                                                                                          | What it styles                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `background`, `surface`, `surfaceRaised`                                                                                                       | the page, panels, cards, menus and dialogs                                                                                                                                           |
| `text`, `textSoft`, `line`                                                                                                                     | text, secondary text, lines                                                                                                                                                          |
| `accent`, `accentText`, `danger`, `dangerText`, `success`, `warning`, `info`, `planned`, `progress`                                            | buttons, focus rings and links; errors and the words on a danger button (white by default: keep 4.5:1); successes; waiting and late; the badges' agreed, dated and being-done states |
| `radius`, `smallRadius`, `shadow`                                                                                                              | corners and the shadow of what floats                                                                                                                                                |
| `font`, `fontDisplay`                                                                                                                          | text and headings                                                                                                                                                                    |
| `barHeight`                                                                                                                                    | the site's fixed bar: notifications sit below it                                                                                                                                     |
| `fieldBackground`, `fieldBorder`, `fieldHeight`, `fieldFocus`                                                                                  | fields, so they look like the site's own forms                                                                                                                                       |
| `labelSize`, `labelSpacing`, `labelCase`                                                                                                       | field labels (`labelCase: "uppercase"`)                                                                                                                                              |
| `buttonRadius`, `buttonHeight`, `buttonPadding`, `buttonGap`, `buttonSize`, `buttonWeight`, `buttonSpacing`, `buttonCase`, `buttonArrowWeight` | every button's shape, size and letters                                                                                                                                               |
| `primaryBackground`, `primaryBackgroundSize`, `primaryText`, `primaryShadow`, `primaryShadowHover`, `primaryGlint`                             | the filled button (a gradient works; the glint crosses it on hover)                                                                                                                  |
| `secondaryEdge`, `secondaryEdgeHover`, `secondaryTextHover`                                                                                    | the outlined button                                                                                                                                                                  |
| `plainUnderline`                                                                                                                               | a line under plain buttons that grows on hover                                                                                                                                       |
| `cardRadius`, `cardPadding`, `cardBackground`, `cardEdge`, `cardLight`, `cardEdgeLight`                                                        | cards: surface, edge (an image, such as a gradient) and the pointer's light on them                                                                                                  |

```tsx
<InterfaceTheme theme={{ accent: "var(--gold)", font: "var(--font-body)", labelCase: "uppercase" }}>
  {children}
</InterfaceTheme>
```

## Pieces

- **`action-menu`** `ActionMenu({ label, items: { key, label, icon?, tone?, disabled?, onSelect }[], className? })`: a
  "more" button opening a menu of actions (the ARIA menu button: arrows skip disabled items and wrap, Home, End,
  Enter, Escape, Tab or a click outside close it and focus returns to the button).
- **`button`** `Button({ look?, pending?, pendingLabel?, icon?, arrow?, ...button })`: `primary` (filled),
  `secondary` (outlined), `plain` (text) or `danger`; an arrow after the words that slides on hover (`arrow`); while
  `pending` a spinner, marked busy, clicks ignored. With `href` a link that looks the same, with the arrow unless
  `arrow={false}`: next/link's `Link`, or the site's own `link` component (one that glides to sections), with
  `target`/`rel` for a new tab. Its words never wrap (`white-space: nowrap`); a button with an icon is marked
  `data-button-icon` and its words `data-button-label`, so a `ButtonGroup` too narrow for them shows the icon alone. Its icon is 16 px, or what `--interface-button-icon-size`
  says (a site's bar sets 14 px, its words' size). A plain button passes `ref` to its element. A secondary button with `aria-expanded="true"` (an Avatar or a menu
  button whose menu is open) keeps its hover look: active.
- **`button-group`** `ButtonGroup({ wrap?, className?, ...div, children })`: a group of buttons whose words never wrap:
  one row (or rows, with `wrap`) while they fit; when they don't (a narrow card, a phone, long Portuguese words), the
  buttons with an icon show only it (`data-fit="icon"`), their words staying their accessible names and showing as a
  tip on hover and keyboard focus (Escape hides it) that follows the words when they change. It measures itself, its container and the window as they change.
  `Card`'s `action`, `EditablePanel`'s buttons and `DetailPanel`'s actions are one.
- **`button-fit`** `fitButtons(group)`: the measurement `ButtonGroup` runs (in the browser): words first, then
  `data-fit="icon"` when the group holds more than its width, or a button's words (its `data-button-label`, or the
  whole button or link without one) are cut, and a button has an icon; decorations (a primary button's glint crossing
  it on hover) never count. Answers whether the words didn't fit.
- **`scroll-fade`** `useScrollFade(reference)`: a box that scrolls sideways (a phone's section menu, a row of tabs)
  fades the edge with more past it (a CSS mask on the element, both edges in the middle, none when all is in view)
  instead of a hard cut; follows scrolling, size and the writing direction. `Tabs` uses it.
- **`calendar`** `Calendar({ events: { id, title, start, end, tone?, href? }[], words: { views, day, week, month, today,
previous, next, more(count) }, locale, timeZone?, view?, defaultView?, onViewChange?, date?, defaultDate?,
onDateChange?, today?, weekStart?, scrollHour?, onSelect?, className? })`: day, week and month views with Today,
  Previous and Next; day and week place events by time (overlapping ones side by side) in a styled scroll area opened
  at `scrollHour`, events over midnight on both days; below 720 px the week is a list of days; the month shows three
  events a day, then "N More". Events with `href` are links, the others buttons (`onSelect`).
- **`card`** `Card({ title?, description?, tone?, action?, actionPlace?, children })`: a panel whose edge and surface catch the
  pointer's light (pointer-web-library's spotlight; the theme decides the light); a titled card says what it is: with
  a `title`, `description` is required (the type checker refuses a title without one; `description={null}` when the
  title is the thing's own name, a person or a warehouse); `tone="danger"` for what can't be undone; an `action` (an Edit button, Add …) comes before the content: beside it, centered on the card's height (`actionPlace="head"`: on the heading's line, the list under both), and
  on a phone beside the heading (or under it, full width, when both don't fit), always before what the card lists; its
  buttons share one row while their words fit, each on one line (its action is a `ButtonGroup` with `wrap`: on a phone
  a button goes to a row of its own when it can't share, and when not even that fits, the buttons show only their
  icons, with a tip; their words never wrap). A card
  holding an open list, menu or popup (`aria-expanded="true"`, `:popover-open`, `[open]`) rises above what follows it,
  so nothing after the card paints over the list.
  One group of actions per card: a card holding an `EditablePanel` gives its other buttons (Delete) to the panel's
  `extra`, beside Edit, never to `action`. Every card is marked `data-card` for browser checks (test-web-library's
  `findButtonAlignmentProblems`).
- **`checkbox`** `Checkbox({ label, ...input })`: a real checkbox drawn like the buttons: outlined like a secondary
  button unchecked, filled like a primary one checked.
- **`code-boxes`** `CodeBoxes({ label, digitLabel, ofLabel, length?, onComplete?, invalid?, disabled?, ... })`: one box
  per digit, square and spread over the width, pasting fills them all, Backspace or Delete clears the box it is on,
  `onComplete` once full; each box reads "Code, digit 3 of 6".
- **`command-search`** `CommandSearch({ words: { open, title, placeholder, close, empty, loading, results }, search(query,
signal), suggestions?, shortcut?, compact?, className? })`: search that opens anything. A button (and Ctrl+K, Cmd+K on
  a Mac, unless `shortcut={false}`) opens a wide dialog with one field; what is typed is searched as typing pauses
  (a newer query aborts the older one; a refused search shows `empty`), and the results show by kind, each a link
  (`{ key, label, description?, href, icon? }` in `{ key, label, results }` groups). The arrows move through every
  result, Enter opens the one marked, a click any; opening one closes the search. `suggestions` show before anything
  is typed; `compact` shows the button's icon alone. The application's `search` decides what is found.
- **`copy-button`** `CopyButton({ value, label, copiedLabel, onCopied? })`: its words never wrap; marked
  `data-button-icon` (its words `data-button-label`), so a `ButtonGroup` too narrow for it shows the icon alone.
- **`empty-state`** `EmptyState({ title, icon?, description?, action?, headingLevel?, compact?, className? })`: what a
  list or an area shows while it has nothing: an icon, a heading (level 3 unless told), what will bring something
  here, and the action that adds the first one, centered.
- **`data-table`** `DataTable({ caption, columns: { key, label, cell, sortable?, compare?, align?, width?, wrap? }[], rows,
identify, words: { actions, loading, sortBy, ascending, descending }, primary?, sort?, onSortChange?, actions?,
onRowSelect?, rowHref?, loading?, loadingRows?, sentinel?, empty?, density?, className? })`: a sortable table (headers as
  buttons with `aria-sort`; sorted on the client with a column's `compare`, or by the server through `sort` and
  `onSortChange`), paged with `usePagedList` (skeleton rows while `rows` is undefined or `loading`, the `sentinel` at
  its end), row actions in their own column, a row opened by `onRowSelect` or `rowHref` (a stored file's, `/file/…`, never prefetched), and `empty` when there is
  nothing. Above 720 px of its container a table scrolling sideways in a styled scroll area; below, a list of cards
  (the primary column as each card's heading, the others as label and value lines, actions centered on the card's
  height) with a Sort By select; screen readers get only the one shown. `density` is `comfortable` (the default) or
  `compact` (shorter rows, more in sight).
- **`detail-panel`** `DetailPanel({ eyebrow?, title, description?, status?, meta?, back?: { href, label }, actions?,
more?: { label, items }, tabsLabel, tabs, defaultValue?, onChange?, hash?, className? })`: the detail of one thing: a
  link back to its list, its kind and name as the page's heading, what it is, its state and a line about it, the
  actions used most always in sight and every other in a More menu (`ActionMenu`), then its parts as `Tabs` (every
  panel stays drawn, only the chosen one shows). The chosen tab is in the address (`#tasks`) unless `hash={false}`.
- **`date-field`** `DateField({ label, words: { chooseDate, previousMonth, nextMonth }, locale, value?, defaultValue?,
onChange?, name?, min?, max?, weekStart?, today?, placeholder?, hint?, error?, disabled?, required? })`: a date
  typed in the reader's order ("02/01/2026" in Portuguese) or picked from the interface's own month grid (never the
  browser's picker), opened by a calendar button that is its own section of the field; the value is ISO
  (`yyyy-mm-dd`, in a hidden field with `name`), "" while what is typed isn't a date within the limits.
- **`date-range`** `DateRange({ label, words: { chooseDates, start, end, previousMonth, nextMonth }, locale, value?,
defaultValue?, onChange?, name?, startName?, endName?, min?, max?, … })`: a start and an end, typed or picked in one
  grid (the first pick the start, the second the end, either order, previewed under the pointer or the keyboard);
  `name` sends `<name>-start` and `<name>-end`.
- **`date-time-field`** `DateTimeField({ label, timeLabel, words, locale, value?, defaultValue?, onChange?, name?,
minuteStep?, min?, max?, … })`: a date field beside the interface's own select of times every `minuteStep` (15),
  giving `yyyy-mm-ddThh:mm` once both are there.
- **`dialog`** `Dialog({ open, onClose, title, closeLabel, children, wide? })`: the browser's modal dialog, always
  centered, closed by Escape, its button or the backdrop, leaving with its opening animation backwards; `wide` gives
  it 640 px (still inside a phone's screen) for a list.
- **`encryption-badge`** `EncryptionBadge({ kind, words, reason?, compact?, ...span })`: how a piece of data is kept,
  the same in every product: `end-to-end` (End-to-End Encrypted, a shield with a lock), `server` (Encrypted on Our
  Servers, a lock) or `none` (Not Encrypted, an open lock; `reason` is required by the types for `none`, refused for
  the others, and shown as its tip). A status badge (`success`, `info`, `neutral`) inside a `Tip` button: its words are
  its accessible name, its sentence (the words' tip, or the reason) a `role="tooltip"` linked by `aria-describedby`,
  opened by hover, keyboard focus or a tap. `compact` shows only the icon, for beside a field; the full pill suits
  cards and forms. Types `EncryptionKind`, `EncryptionBadgeWords` (`endToEnd`, `endToEndTip`, `server`, `serverTip`,
  `none`) and `EncryptionBadgeProperties` in `encryption-badge/type`.

  ```tsx
  import { EncryptionBadge } from "@sharadox/interface-web-library/encryption-badge";
  import { ENCRYPTION_BADGE_WORDS } from "@sharadox/interface-web-library/encryption-badge-words";

  <EncryptionBadge kind="end-to-end" words={ENCRYPTION_BADGE_WORDS[locale]} />
  <EncryptionBadge kind="none" reason={t("event-time-reason")} words={ENCRYPTION_BADGE_WORDS[locale]} compact />
  ```

- **`encryption-badge-words`** `ENCRYPTION_BADGE_WORDS`: the badges' words in English (`en`) and Portuguese (`pt`),
  the same for every product (pass them as `words`, or put them in the application's internationalization messages).
- **`filter-bar`** `FilterBar({ words: { search, searchPlaceholder?, searchClear, filters, filtersClear }, search?,
onSearchChange?, chips?: { value, label, count? }[], selected?, onSelectedChange?, single?, clearable?, disabled?, className? })`: a search
  field (its icon and clear button sections of their own; Escape clears it) and filter chips drawn like the checkboxes
  (outlined, filled once on, `aria-pressed`), on as many lines as they take, with Clear Filters once any is on;
  `disabled` accepts nothing while the list's data is on its way.
- **`number-field`** `NumberField({ label, words: { decrease, increase }, value?, defaultValue?, onChange?, name?,
min?, max?, step?, decimals?, locale?, prefix?, suffix?, stepper?, hint?, error?, disabled? })`: a spin button typed
  the reader's way ("1234,5" in Portuguese), sent as a plain number in a hidden field and to `onChange` as soon as it
  reads as one (typed, pasted or filled in, before the field is left), rounded to its decimals (the step's unless
  told) and kept within its limits, and shown that way on leaving it; arrows, PageUp, PageDown, Home and End move it, as do
  its − and + buttons; a unit before or after is its own section.
- **`pending-mark`** `PendingMark({ label })`: a small spinner with "Saving…" beside a value already shown as it will
  be.
- **`skeleton`** `Skeleton({ label, shape?, lines?, rows?, height? })`: `lines`, `card`, `list`, `profile` or `cards`,
  shimmering, read once by screen readers.
- **`progress-bar`** `ProgressBar({ label, value?, max?, valueText?, tone?, hideLabel?, className? })`: how far
  something has come ("Tasks Done · 3 of 8"), filling smoothly, read aloud as a progress bar; busy (sliding) without
  a value.
- **`section`** `Section({ id?, title, description, action?, level?, hideTitle?, className?, children })` and
  `SectionAction({ children })`: one section of a page (`level` 2, the display face) or a sub-section of one (3, the
  sub-heading's look): its heading, the line saying what it is (required; `null` with a hidden title), and its Add or
  primary action in the heading's row at its end, full width under the line on a phone, always before the content.
  `SectionAction` moves an Add drawn deep inside the content (beside the form state it opens) into the nearest
  section's row; outside any section it stays where it is, at the row's end. Lists' empty states sit bare and centered
  in the section (`EmptyState`), never in a card.
- **`select`** `Select({ label, options, value?, defaultValue?, onChange?, name?, placeholder?, disabled? })`: a select
  drawn by the interface, keyboard and screen readers as a native one (arrows, Home, End, letters, Enter, Escape); as
  wide as its box, a long chosen name cut short with an ellipsis, never pushing a dialog or a form wider.
- **`skeleton-value`** `SkeletonValue({ label?, width?, circle? })`: a skeleton for one value (a name, a count, a
  picture), so the labels and buttons around it show at once.
- **`side-menu`** `SideMenu({ label, groups: { key, label, items: { key, label, href, icon, current?, count? }[] }[],
words: { collapse, expand }, look?, memory?, defaultCollapsed?, onCollapsedChange?, onNavigate?, top?, className? })`:
  the menu of a large application's areas down the side: named groups of links (a group without links is left out;
  with none at all, nothing is drawn), the open one marked, counts beside those with things waiting. It folds to its
  icons, each showing its words as a tip on hover or keyboard focus, and remembers the choice in the browser under
  `memory`. `look="full"`: every link at full size, never folding, for a phone's full-screen menu (`onNavigate`
  hears a tap, to close it). `top` sits above the groups (a `CommandSearch`).
- **`status-badge`** `StatusBadge({ tone?, icon?, children, ...span })`: a state in a small pill, its words first
  and a dot (or an icon) in its tone's color: `neutral`, `accent`, `info` (agreed), `planned` (dated), `progress` (being done), `success`, `warning` or `danger`; a long state ends
  in an ellipsis rather than overflowing.
- **`stepper`** `Stepper({ label, steps: { key, label, description? }[], current, orientation?, onStepSelect?,
className? })`: the steps of a process as an ordered list: finished ones checked, the current one marked
  (`aria-current="step"`), upcoming ones soft, joined by a line that fills; vertical below 560 px of its container or
  when asked; finished steps are buttons with `onStepSelect`.
- **`switch`** `Switch({ label, shownLabel?, checked, onChange, disabled? })`: flips the moment it's pressed with a
  loader on its knob, and flips back when `onChange` answers false; `shownLabel` is what it shows beside it when that
  differs from its accessible name `label` (a short "Email" where a column names the rest, or `""` for nothing).
- **`tabs`** `Tabs({ label, tabs: { value, label, count?, badge?, panel?, href? }[], value?, defaultValue?, onChange?,
keepMounted?, className? })`: ARIA tabs (roving focus; arrows, Home and End choose at once) with a line gliding
  under the chosen one, scrolling sideways when too wide; with `href` on the tabs, a menu of links (`aria-current`) for
  an application's areas.
- **`text-area`** `TextArea({ label, tip?, hint?, error?, ...textarea })`: the text field's twin for longer writing (same label,
  tip, hint, error, border and focus), resized only in height, with the interface's thin scrollbar.
- **`text-field`** `TextField({ label, tip?, prefix?, suffix?, hint?, error?, ...input })`: the prefix ("@") and suffix
  are their own sections, at least square, never part of the value; an error marks it invalid and is read with it.
- **`timeline`** `Timeline({ label, items: { key, title, time?, timeText?, description?, icon?, tone? }[], reversed?,
className? })`: what happened, in order, as an ordered list down a line, each event with its mark, title,
  machine-readable time and details.
- **`tip`** `Tip({ text, label, children? })`: a question mark beside a label that explains it; given `children`, the
  button shows them instead (a badge whose sentence is its tip), still named by `label`.
- **`toast`** `ToastProvider({ label, dismissLabel, duration?, children })` and `useToast().notify(message, tone?)`:
  notifications at the top right below the bar, hiding themselves after a few seconds or closed by hand. While a
  dialog is open they show inside it (the last one opened), so they are always above the dialog and its backdrop, and
  their close button works.

## Screen helpers

The ways an application's screens work, shared by every application (moved from `@sharadox/account-web-library`, which
re-exports them):

- **`screen-action`** `useScreenAction(words)` → `run(action, done?)`: runs a server action answering `ScreenAnswer`
  (null once done, or a `ScreenRefusal` `{ reason, retryAfterSeconds? }`) and shows a notification: `done` (or
  `words.done`), `words.explain(refusal)`, or `words.failed` when it threw; true when done, so the screen keeps its
  instant change or takes it back. Keep `words` stable.
- **`optimistic-list`** `useOptimisticList(base, identify)` → `{ items: { item, pending }[], add(item, run), remove(id,
run) }`: additions and removals show at once with a loader, and go back when `run` answers false. An addition whose
  key is already listed shows no second row, yet `run` still asks the server (never a silent refusal): its answer is
  `add`'s, and the screen shows the refusal on its field and as a notification.
- **`page`** (server, needs `kysely`) `readPage(query, keys, { cursor?, limit? })` → `Page<Row>` `{ items, nextCursor }`
  (keyset paging, 100 a page at most), `readEveryPage(read)`, `pageLimit`, `encodeCursor`, `decodeCursor`, `isCursor`,
  `PAGE_SIZE`, `PageInputError`; types `PageInput`, `Page<Item>`, `PageKey`.
- **`paged-list`** `usePagedList(page, readPage, identify)` → `{ items, loading, complete, sentinel }`: a list a page at
  a time on screen, the next page read as the list's end scrolls near.
- **`page-sentinel`** `PageSentinel({ onVisible })`: the invisible mark at a list's end that asks for the next page.
- **`editable-field`** `EditablePanel({ words: { edit, save, cancel, saving, saved }, label, view, fields, onSave,
preview?, ready?, note?, editLabel?, editButton?, extra?, refusalField?, titled? })`: data shown read-only with Edit, then its
  fields with Save and Cancel (or Escape); with `preview` the new value shows at once, marked as saving, and a refusal
  brings the form back as typed with its reason, once: on the field `refusalField(refusal)` names (the fields show it,
  `fields(saved, errorOn)` gives `errorOn(name)`), or under the form when it names none, and always as a
  notification; `editButton` draws the Edit button another way (one disabled with why). Its
  buttons sit beside the value, and under it, full width, when both don't fit, always sharing one row; `titled` (a
  card of several values) puts `label` as a title on one line with Edit, `note` under it, the values after.
- **`heading-description-check`** (Node, for unit tests) `checkHeadingDescriptions(folder, { components? })` →
  `{ file, line, component }[]`: every element of the given components (`Card` by default; add the application's
  own sections, `AccountSection`, `PlatformSection`) written with a `title` and no `description` in a folder's source,
  tests and fixtures left out; an application's unit test expects it to be empty (every section, card and area says
  what it is). Types `UndescribedHeading`, `HeadingDescriptionCheckOptions`.
- **`identifier-words`** `identifierWord(words, identifier, applicationIdentifier?)`: an identifier's words (the
  database keeps identifiers, never display text), the Application's own first, without regard to case, else the
  identifier itself; type `IdentifierWords`.

The date pieces are made of smaller ones, usable alone: **`month-grid`** `MonthGrid` (the ARIA date picker's grid:
arrows, Home, End, PageUp, PageDown, with Shift a year, Enter, Space; limits), **`date-popup`** `DatePopup` (the
non-modal popup under a field, closed by Escape or a press outside, focus returned), **`date-text-input`**
`DateTextInput` (a typed date in the reader's order), **`date-text`** (`dateTextPattern`, `formatDateText`,
`parseDateText`) and **`calendar-date`** (ISO date arithmetic: `parseIsoDate`, `formatIsoDate`, `addDays`, `addMonths`,
`weekdayOf`, `startOfWeek`, `monthWeeks`, `clampIsoDate`, `zonedParts`, `todayIsoDate`; time zones and `addDays` come
from `@sharadox/time-web-library`).

## Styles

Styles for your own CSS modules: `@use "style/interface" as *;` (from this package's `source`) gives the tokens
(`$accent`, `$surface`, `$warning`, …) and the `scrollbar`, `focus`, `card`, `visually-hidden` and `control-field`
mixins.

## Visual tests

Every piece has a fixture (`source/<piece>/test-fixture/index.tsx`) showing its states, and an `end-to-end-test.ts`
that screenshots it in two looks (the plain defaults and a dark, gold one) on a desktop, a phone and at 320 px, where
nothing may overflow the page. `pnpm visual:start` serves the fixtures (`/?piece=<folder>&theme=plain|decorated`) with
Vite; `pnpm test:end-to-end` runs Playwright against them (`--update-snapshots` keeps new screenshots).

## License

Licença de Código Aberto Sharadox (Sharadox Open Source License), versão 0.3.0. See [LICENSE.md](LICENSE.md): the [Portuguese text](source/license/portuguese.md) is the binding one, the [English translation](source/license/english.md) is for convenience.
