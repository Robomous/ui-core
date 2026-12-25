<!--
Draft of the GitHub release notes for v0.7.0. Not published. It follows the body of the v0.6.0
release: an opening paragraph, then Check these, New, Fixes and Changed. Create the release by
hand after the tag, with the maintainer's approval, and paste everything below the line.
-->

---

One family of exports is removed, with the maintainer's approval: `Table`'s twelve parts, which `DataTable` replaces (#290; [MIGRATION-0.7.md](https://github.com/Robomous/ui-core/blob/v0.7.0/docs/MIGRATION-0.7.md), section 1, has the edit). No other export, prop or variant key is removed or renamed, and no prop type is narrowed, so 0.6 code that does not import `Table` still type-checks. What changes is how the kit is verified and documented, corners named by role, a redrawn field (one surface, one focus, one hover), a redrawn Switch and Slider, one table (`DataTable`), a new filter row that replaces `FilterParamsBar` (deprecated, removed in 0.8), and a few behaviours a screen reader, a test or a stylesheet can notice. [MIGRATION-0.7.md](https://github.com/Robomous/ui-core/blob/v0.7.0/docs/MIGRATION-0.7.md) lists each one and the edit it needs, if any.

## Check these

- **The package is for client components only.** React Server Components are not supported in 0.7.0. Import it from a module that begins with `"use client"`. `readFilterParams` and `writeFilterParams` are pure and may be imported on the server.
- **`FilterParamsBar` is deprecated for `FilterBar`** (#267) and goes in 0.8. `FilterParamsBar`, `useFilterParams`, `readFilterParams`, `writeFilterParams`, `FilterDefinition`, `FilterOption` and `FilterValues` carry `@deprecated` and keep working. MIGRATION-0.7.md maps every prop and says that a `?status=x` link reads the same in both.
- **`className` on `Switch`, `Checkbox` and `RadioGroupItem`** now lands on a 24px button, with the drawn control inside it. A `className` that styled the colour, border or size of what is drawn targets `*:data-[slot=switch-track]`, `*:data-[slot=checkbox-box]` or `*:data-[slot=radio-group-circle]` instead.
- **Corners are named by role** (#290). Four utilities on four new variables: a mark `rounded-mark` (4px), a control `rounded-control` (10px), a surface `rounded-surface` (8px) and an overlay `rounded-overlay` (8px). Button, Input and the other controls go from 8px to 10px; Card, Popover, the menus and Toast from 10px to 8px; Dialog from 18px to 8px; a Badge and a FilterBar chip from round to 4px; a Sheet gets 8px on the corners that face the page. `--radius` is `0.5rem` (it was `0.625rem`), so Tailwind's `rounded-*` steps in an app's own markup move too, 2px smaller up to `2xl`. The exported `cn` knows the role utilities, so a `className` that rounds a part still wins. MIGRATION-0.7.md has the full table and how to put a 0.6 corner back.
- **The Switch is redrawn** (#294, *Tecla*): a 36×20 trough (`sm` 28×16) holding a round key 2px inside, where 0.6 drew a 28×16.6 capsule. A row sized around the old track gains a few pixels; the 24px target is unchanged.
- **Focus is two recipes, chosen by whether the part has a border to darken.**
  - Select, Field cards, Button, Toggle and Badge wear the **soft focus**: the border takes the new `--ring-soft` role and a 3px ring of it at 30% sits outside (`focus-ring-soft`). Every text field (Input, Textarea, SearchInput, InputGroup, a ButtonGroup that holds an Input, NumberStepper, Composer and the Combobox field) wears the **field focus**, the same values as two roles, `--focus-edge` and `--focus-halo` (`focus-ring-field`), so a field and a Select focus alike. It follows the maintainer's design reference and is below the 3:1 WCAG 1.4.11 asks of a focus indicator, on purpose; DESIGN, *Surfaces, borders and focus*, records the measured values.
  - Checkbox, Switch and Radio wear the **soft focus in blue**: a `--selection` edge and a 3px glow of it at 30% (34% in dark), `focus-ring-selection`. It is below 3:1 against the page (1.53:1 and 1.84:1), by the maintainer's choice.
  - Every other focusable part (Tabs, Accordion, Sidebar, Toast and the scrollers among them) wears the **opaque focus**: a 2px ring of `--ring`, neutral-500, the `focus-ring` utility. Its colour is `!important`, so a `className` cannot recolour it.
  - `Button` and `Badge` status variants no longer draw their own faint ring.
- **One surface and one hover for every field** (#278, #272): a 1px `--input` edge over `bg-input/20` (`/30` in dark), prefixes, suffixes and placeholders in `--muted-foreground`, and a faint instant hover veil (`--field-hover`). `InputGroup`'s default `variant` is now `outline`; `filled` is an explicit opt-in. A selector or a screenshot that expected the old filled default notices.
- **A pressed `Button` scales to 0.97** instead of moving down 1px, and a `SplitButton` scales as one object (#261). Keyboard presses and reduced motion never scale.
- **`FieldError` opens and folds its row** instead of popping in (#263); its `role="alert"` element is now a grid wrapper around a new `field-error-content` slot.
- **An invalid field is red and nothing else**: a destructive border with no ring at rest, and a soft destructive ring on focus, never a grey ring over a red border. Its label and value keep their own colour; only `FieldError` is red. A Checkbox, Switch or Radio has no field border to carry this, so an invalid one keeps its destructive ring, and its glow turns red on focus.
- **Menus follow the page.** `Select`, `Combobox`, `DropdownMenu` and `ContextMenu` popups no longer force the dark theme: on a light page they are light, like `Popover`. Add `className="dark"` to the content part to keep a dark menu.
- **A charcoal primary** (#206): `--primary` is `oklch(0.25 0.009 286)` in light and `oklch(0.92 0.004 286)` in dark, and the default Button is lit from inside (a top light, a bottom shade, no outer shadow). Ink on it reads 15:1 at rest and about 10:1 on hover in light. Every part that paints `primary` follows, and `--sidebar-primary` takes the same charcoal (it was shadcn's blue in dark).
- **Contrast.** In light, `--muted-foreground` is neutral-600 and `--destructive` is red-700; in dark, `--destructive` is red-300. Destructive hover on the `Badge` link is `/15` in light and `/25` in dark. Muted text, destructive ink and destructive hover clear 4.5:1, and the dark invalid border clears 3:1. A screenshot test with a tight tolerance will notice. To keep the old dark value, declare `--destructive` after the import.
- **A `selection` role for what is on** (#246): a checked Checkbox, a chosen Radio and an on Switch fill with `--selection`, `#1e6af1` under white in light (4.79:1) and the same blue lightened under neutral-950 in dark (7.80:1), instead of `primary`; the Slider is drawn in neutrals. A hovered checked control takes 10% of `foreground` into its fill; a press scales it to 92%. Declare `--selection` after the import to change it.
- **The Slider is redrawn** (#297, *Fija*): one 32px row, where 0.6 drew a thin track and a 12px thumb. A `muted` trough holds a raised block, the filled range, in neutral roles only, with a thin handle inside its end. The new `label` prop writes the name on the block, and the value is written at the end of the row at all times (`showValue`, on by default; formatted by `Intl.NumberFormat` with `format` and `locale`). An app that writes its own readout beside a slider shows it twice: drop it or pass `showValue={false}`. The pointer and keys are the component's: a press anywhere sets the nearest thumb, a touch waits 4px so a vertical swipe scrolls the page, a range's thumbs stop at each other, and Home and End move the focused thumb to its own bounds. `aria-invalid` and `aria-describedby` land on each thumb.
- **`Tabs orientation="vertical"`** now uses ArrowUp and ArrowDown and announces `aria-orientation="vertical"`.
- **The destructive `Button` stays soft** (#298): the classes it wore in 0.6, `bg-destructive/10 text-destructive`, with a destructive focus edge and the soft focus's 3px ring, where 0.6 drew 2px. It changes only through the roles (below) and that ring. `--destructive-foreground` is red-50 in light and red-950 in dark, for an app that writes a solid destructive variant of its own; MIGRATION-0.7.md has one.
- **`DestructiveActionModal`:**
  - It is `role="alertdialog"`.
  - While `loading`, the input is `readOnly` and the buttons are `aria-disabled` instead of `disabled`, so focus stays inside.
  - An `error` moves focus to the input.
  - It always reopens with an empty phrase.
  - The phrase to type is a mono chip without quotes, and the modal is never wider than 28rem (`max-w-md`), on a phone too. A new optional `resource` draws what goes as an object: its name in mono, an environment badge and counts.
- **`Dialog` and `Sheet`** return focus to whatever opened them when there is no trigger, on every close path. One opened from a menu item returns focus to the button that opened the menu.
- **`Drawer`** takes focus when it opens. Pass `autoFocus={false}` to opt out. Opened from state, with no `DrawerTrigger`, it returns focus to whatever opened it (#223).
- **`Snippet` and `CodeBlock` copy** announce "Copied" (or "Copy failed") in a polite live region. `Snippet` checks the button and calls `onCopy` only when the clipboard accepted the write; a rejected write calls the new `onCopyError`.
- **`SearchInput`** clears on Escape even when a parent already called `preventDefault`, as Radix Dialog does.
- **Scrollers are tab stops while they overflow:** `ScrollArea`, `AttachmentGroup`, `Snippet`, `DataTable` and the code in `CodeBlock`, when nothing inside them is already tabbable. Name them with `aria-label` or `aria-labelledby`. A `CodeBlock` that fits is no longer a tab stop.
- **`CodeBlock` with `switcher="tabs"` and a header** puts the tab row inside the `figcaption`. A selector that assumed the `tablist` is a direct child of the `figure` needs `figure [role="tablist"]`.
- **`useFilterParams`** returns no filters on the server and in the first render of a hydrating client, then the address's filters, so a server-rendered page no longer risks a hydration mismatch. A client-only render is unchanged.
- **`SidebarMenuButton`** shows its tooltip only when the sidebar is collapsed on a desktop.
- **The Sidebar's motion** (#232): off canvas the panel slides on `translate`, the panel and its gap ease out over 200ms, and on a desktop `⌘/Ctrl+B` toggles with no animation.

## New

- **`DataTable`** and its parts (#290): one table for the whole system, on TanStack Table v9, exported from the main entry and replacing `Table` (see the opening paragraph). It sorts, filters, hides columns, selects rows and pages; `sortable={false}` with `paginated={false}` makes a table the reader only reads. The checkbox column and the first data column stay pinned while it scrolls sideways, and a right-to-left page mirrors it.
- **`rounded-mark`**, **`rounded-control`**, **`rounded-surface`** and **`rounded-overlay`** on `--radius-mark`, `--radius-control`, `--radius-surface` and `--radius-overlay`: the role radii.
- **`FilterBar`**, **`useFilterBarParams`**, **`readFilterBarParams`**, **`writeFilterBarParams`**, **`resolveFilterBarDateRange`** (#267): a row of filters over a list. A pill search, a pill per quick filter that turns in place into a tinted chip once it holds a value, «+ Filter» for the rest, and the result count with «Clear all» below. Options (a checklist with search, counts and icons), date-range and number-range filters; one APG toolbar; kept in the URL by the hook or, under a router, by the two helpers.
- **`Calendar`** (#268): a month grid that chooses a day or a range as ISO dates, with the WAI-ARIA date picker keys, `min`, `max`, `isDateDisabled`, a `locale` and no date library. FilterBar's custom date range uses it.
- **`--selection-ink`**: text on a tint of `selection`, 5.96:1 in light where the blue itself read 4.18:1.
- **`NumberStepper`**, **`NumberStepperInput`**, **`NumberStepperDecrement`**, **`NumberStepperIncrement`**: a number field with minus and plus buttons over Base UI's `NumberField`, with step, bounds, press-and-hold and a locale-aware parse.
- **`SortableList`**, **`SortableListItem`**, **`SortableListHandle`**, **`SortableListRemove`**: a list reordered by dragging or with the keyboard, on UI SDK's `createReorder`; the item itself moves, the others spring aside, and with `handle` a row can carry a round × that removes it. **Experimental:** it rests on a UI SDK beta, so a minor release may change it.
- **`EmptyGhost`**, **`EmptyGhostSlot`**, **`EmptyDragItem`** and `Empty`'s `shortcuts` (#247): the dashed silhouette of the content to come, shaped like it (`cards`, `rows`, `tiles`, `table`), which the reader fills by dropping a file, dragging a record onto a slot, pressing a key or a button. Additive: `Empty` and its other parts are unchanged.
- **`SidebarBrand`**, **`SidebarBrandTrigger`** and **`SidebarEdgeTrigger`** (#232): the collapse control on the brand row, the logo that expands a collapsed panel, and on a phone a tab on the screen's edge that opens the Sheet and a knob on its edge that closes it.
- **A bottom sheet on `Drawer`** (#223): `DrawerContent variant="sheet"` with `DrawerSizeControl`, `DrawerSheetBody` and `DrawerSheetSection`. It settles at vaul's snap points (Peek, Half, Full), shows more as it grows, keeps what a size cannot show `inert`, and resizes from the keyboard.
- **`readFilterParams`** and **`writeFilterParams`**: keep `FilterParamsBar` state in a router's search params. The package still depends on no router.
- **Agent docs in the package.** `llms.txt`, a Markdown reference for each of the 60 components and a machine-readable manifest, matched to the installed version. They also resolve as `@robomous/ui-core/llms.txt` and `@robomous/ui-core/components.manifest.json`. Every component page now says when to use it and when not to.
- **Agent instructions and skills** in the repository: `AGENTS.md`, and skills for UI SDK, building a component and reviewing one.
- **Verification.** Real-browser tests on the docs site in Chromium, Firefox and WebKit, an axe audit of every demo in both themes, ARIA-pattern checks with UI SDK's `checkPattern`, visual regression, and CI that runs every suite before a release.
- **`Composer`** and its parts (#242): a textarea composer whose footer folds by its own width instead of wrapping, with optional Markdown formatting, a count that is always visible, and a send button.
- **Progress with named stages** (#241): `type` (`bar`, `segments`, `circle`), `label`, `stages` and `announce`, a spring that keeps up with bursts, an indeterminate loop, and a new `--progress` role (blue-600, blue-400 in dark) in place of `primary`.
- **`--selection`**, **`--selection-foreground`** and **`focus-ring-selection`**: the colour of what is on, and its focus.
- **`--ring-soft`** and **`focus-ring-soft`**: the colour role and the utility of the soft focus. `--ring` and `focus-ring` are unchanged.
- **`ResizeHandle`** gains a resting grip and, with `collapsible`, a button that collapses the panel to a rail and brings it back at its width (`collapsed`, `defaultCollapsed`, `onCollapsedChange`, `collapseLabel`, `expandLabel`) (#235).
- **Smaller additions:** `Collapsible` opens and closes by animating a grid row with no layout jump; `ShowMore` animates its height with an edge fade and an anchored trigger; `Command` is a launcher palette with a sliding highlight, a footer and a skeleton; `Snippet` takes `overflow="truncate-middle"`; `Badge` has a `count` variant that sits in its host's pocket; `CardFooter` is a muted band bled to the card's edges; `Select`'s list opens beside its trigger (`position="popper"`, `align="start"` by default).
- New props:
  - `Slider` `label`, `format`, `locale` and `showValue`;
  - `Drawer` `autoFocus`;
  - `ScrollArea`, `AttachmentGroup` and `Snippet` `aria-label` and `aria-labelledby`;
  - `Snippet` `onCopyError`, `copyLabel`, `copiedLabel` and `copyFailedLabel`;
  - `CodeBlock` `copiedLabel` and `copyFailedLabel`.

## Fixes

- `Snippet`'s `onCopy` type compiles as documented.
- `Toast` action, cancel and close buttons show a focus ring.
- An opaque focus ring of at least 3:1, light and dark, on every focusable part that has no border to darken.
- `Switch`, `Checkbox` and `RadioGroupItem` are 24px targets.
- Keyboard users can scroll `ScrollArea`, `AttachmentGroup`, `Snippet` and a table wider than its card.
- The first Escape on the mobile `Sidebar` closes the Sheet, not an invisible tooltip.
- `FilterParamsBar` focus, announcements and Enter handling; `CodeBlock` language tabs, copy announcement and `figcaption` order; `SearchInput` ref, shortcut and `readOnly` semantics.
- A `Dialog` opened from a menu item no longer leaves focus on the page when it closes.
- `useFilterParams` hydrates without a mismatch.

## Changed

- **Dependencies:** `@tanstack/react-table` (`^9.3.5`) is a runtime dependency for `DataTable`. `@ui-sdk/core` and `@ui-sdk/react` are runtime dependencies, pinned to `0.1.0-beta.24`; only `SortableList` imports them. `cn` is pinned to `0.2.5`. A bundle that imports `Button` carries none of them.
- **Size:** the tarball grows from 125 KB to 804 KB (296 files), mostly because the agent docs ship in it. A `Button`-only bundle is 55,335 B minified (18,180 B gzip), from 53,831 B; esbuild 0.28.2, React external, on the packed tarball.
- **Docs:**
  - A new ADR records how a component chooses its foundation and when UI SDK is allowed.
  - The component audit and the advanced-component evaluation are under `docs/architecture/`.
  - `CONTRIBUTING.md` gains a policy for experimental components.
  - The docs site's examples show each component's variants and a few simple uses, such as a form and a loading button, instead of product-specific scenarios.
