# Robomous design foundations

## Purpose and ownership

`@robomous/ui-core` is sixty React components this repository owns outright, over behaviour from
Radix UI and Base UI — plus cmdk under `Command`, vaul under `Drawer`, sonner under `Toaster`,
UI SDK under `SortableList` and `ComboboxVirtualList` and TanStack Table under `DataTable` — and
the one stylesheet they resolve through. The package is **built on top of shadcn/ui**: a component
starts as an item of the shadcn registry, installed through `components.json`, and from that moment
it is ordinary source here — edited with a reason, a test and a review like any other file, never regenerated and never compared
back to upstream. It is not an extension of shadcn. shadcn supplies the starting point and the
utility and variant layer the stylesheet vendors; Radix, Base UI, cmdk and vaul supply focus
management, keyboard interaction, dismissal, `aria-*` relationships and the `data-*` state
attributes, and UI SDK the reordering and virtualization no primitive has (ADR 0001 decides where
it may be used); Robomous owns the API, the styling, the semantic variants, the geometry and the
public contract.

The package is product-agnostic. Shells, navigation, domain cards, model selectors, user menus,
billing screens and the like stay in the product that needs them until the *same composition* is
shared by at least two products. A pattern that earns that gets its own package; nothing here is
reserved for it in advance.

This document states the rules the package holds itself to and how each one is held. A component's
anatomy and variants are read from `src/components/`, where they live;
[`docs/components/README.md`](components/README.md) says what each is for, and
[`docs/generated/`](generated/llms.txt) holds each one's contract for agents. The process (scripts,
adding a component, tests, releasing) is in [CONTRIBUTING.md](CONTRIBUTING.md).

## The shape of the package

```text
src/components/*.tsx   the components, one file each, exported by name from src/index.ts
src/behaviors/*.ts     interaction logic beyond a primitive, without classes (ADR 0001, section 4)
src/hooks/*            the hooks the components are built on (useIsMobile, useKeyboardScrollStop)
src/lib/*              helpers shared by components (clipboard, address, filter URL helpers)
src/icons.ts           lucide-react re-exported whole, the ./icons subpath
src/theme/styles.css   the one visual contract: tokens, the trimmed Tailwind palette, base layer
src/theme/shadcn.css   shadcn's utility and variant layer, vendored byte for byte, never edited
components.json        the shadcn CLI's configuration: style, stylesheet, aliases
tests/                 unit (jsdom), browser (Playwright), visual, package (packed consumer):
                       see Verification below
examples/catalog/      the documentation site (Astro), importing the real package
```

Internal imports are written against the `@/` alias `components.json` declares (`@/components/…`,
`@/hooks/…`), which is what the CLI writes. `tsconfig.json` resolves it, `tsc-alias` rewrites it
to relative paths with extensions in `dist/`, and `vitest.config.ts` resolves it for the tests. The
older components import relatively; both forms are fine, and neither is rewritten to the other.

A consumer imports two things, and a third when it draws icons of its own:

```ts
import "@robomous/ui-core/styles.css"; // once, in the app's entry
import { Button, Card } from "@robomous/ui-core";
import { CheckIcon } from "@robomous/ui-core/icons";
```

`@robomous/ui-core/icons` is lucide-react, re-exported whole (`src/icons.ts`), so an app's icons
and the components' come from one set at one version. It is the one `export *` in the package, and
a subpath rather than part of the main entry: four lucide names — `Badge`, `Command`, `Sheet`,
`Sidebar` — are components here, and the main entry is meant to be read name by name.
The `…Icon` spelling is the one to use. lucide-react has no side effects, so one icon imported is
one icon bundled.

DataTable is the package's one table, on TanStack Table v9, exported from the main entry. It
replaced `Table` in 0.7 (#290): a table that only shows rows is a DataTable with
`sortable={false}` and `paginated={false}`, and its anatomy (the card, the scroller, the rows and
cells) is DataTable's own, not exported. `@tanstack/react-table` is a dependency, imported by
`src/components/data-table.tsx` alone; `sideEffects` lists only CSS, so a bundle that imports no
DataTable part carries none of it (`tests/package/consumer.test.ts` holds that, and reports what
TanStack Table adds to a DataTable bundle). The main entry exports the column helper and the types
a column definition needs, bound to the features DataTable registers, so a consumer writes its
columns without importing TanStack.

**DataTable is the maintainer's exception to "no dependency type in an exported prop".** A
component here keeps its library's types out of its public types (for UI SDK, [ADR 0001, section
3](adr/0001-ui-sdk-adoption.md#3-robomous-owns-the-public-api)); DataTable cannot, because its
columns are TanStack Table's model. Its `columns` prop is `DataTableColumnDef`, TanStack's
`ColumnDef` bound to DataTable's features, and `useDataTable` returns TanStack's table instance
(`DataTableInstance`). The maintainer approved exactly those two. Everything else stays ours: the
six state slices are DataTable's own plain shapes (`DataTableSortingState` and its siblings), and
every callback receives a value, never TanStack's updater. The exception covers DataTable alone.

There is no policy engine. The invariants below are held by CSS, by TypeScript, by ESLint, by the
component API, or by a test that observes behaviour — never by a scanner of our own.

## Tokens

**The tokens have one home: [`src/theme/styles.css`](../src/theme/styles.css).** Tailwind v4 is
CSS-first, so the stylesheet is not a mirror of a config; it *is* the config. There is no
`tailwind.config.js` in this repository and there must not be one.

Both themes are declared in full — a value in `:root`, a counterpart in `.dark` — and exposed to
Tailwind through `@theme inline` as `--color-<role>: var(--<role>)`. Every rule below is written
against a **role**, never a light-mode value: "the page" resolves per theme and is never asserted
to be white.

**The colour vocabulary is two layers.** The roles below are what components and screens paint
with. Underneath them is Tailwind's own palette, trimmed to eighteen scales (*The palette*,
below); everything else Tailwind ships — `slate`, `gray`, `zinc`, `stone`, the tinted neutrals,
`bg-white`, `bg-black` — compiles to nothing, in this package and in every consumer. The roles
are exactly:

| Family | Roles |
| --- | --- |
| Surfaces | `background`, `card`, `popover`, `muted`, each with a `-foreground` |
| Emphasis | `primary`, `secondary`, `accent`, each with a `-foreground` |
| Selection | `selection`, with a `-foreground`: what a control that is on fills with; `selection-ink`, text on a tint of it |
| Status | `success`, `warning`, `info`, `destructive` |
| Measure | `progress` |
| Structure | `border`, `input`, `ring`, `overlay` |
| Shell | `sidebar` and its seven companions, kept because two product shells paint with them |

`primary` is the one high-emphasis colour; `accent` is the interactive hover/focus surface a row
or a menu item lights up with, never what a button fills with. Since #206 `primary` is a charcoal
in a cool hue, `oklch(0.25 0.009 286)`, inverted in dark to a light grey in the same hue,
`oklch(0.92 0.004 286)`, under the unchanged `primary-foreground` (neutral-50, neutral-900). They
are the two tinted literals among the greys: zinc, the scale that holds them, is closed, and
neutral has no hue. Kept dark in dark, the charcoal read 1.41:1 against the page and `text-primary`
1.27:1, so the role inverts as it always did. `overlay` is the scrim behind a
Dialog or a Sheet: a purpose, not a pigment.

`selection` is what "on" fills with (#246): a checked Checkbox, a chosen Radio, an on Switch
and a Calendar's chosen days, so the charcoal `primary` stays the colour of the main action and a
chosen option reads as chosen, not as a button; the Slider holds a value, not an "on", and is drawn
in neutrals (#297). It is the blue the maintainer picked, `#1e6af1` (`oklch(0.563 0.216 261.1)`)
under white, 4.79:1; in dark the same blue mixed 62% with white in sRGB (`oklch(0.716 0.133
261.3)`, `#73a3f6`) under neutral-950, 7.80:1. It paints nothing else: a selected row, a menu item
or a tab keeps `accent`.

`selection-ink` is text on a tint of that blue (#267): an applied FilterBar chip is
`text-selection-ink` on `bg-selection/10`, and so are the days inside a Calendar range (#268), on a
`selection/10` band rounded into the two filled ends. The blue itself read 4.18:1 on the light
page's tint, under the 4.5:1 a 12px label needs, so the ink is a step darker in light, blue-700
(5.96:1 on the page's tint, 5.14:1 on the `/15` hover over `muted`, the tightest), and a step
lighter in dark, blue-300 (9.70:1, and 6.44:1 at the tightest). Both are steps of the kept blue, not
literals.

A Calendar marks today with a 1px inset ring of `border` (#268), the structural line, not a role
of its own. It is quiet on purpose and is not the only cue: the day is `aria-current="date"`, and a
chosen day, a range's band and a marker's dot all sit above it. A marker's dot is the day's own ink
(`currentColor`), so it turns `selection-foreground` on a chosen end.

`progress` is what a Progress fills with (#241): a measurement, not the one action, so it is not
`primary`, whose charcoal on a grey track reads as a disabled control. It is blue-600 in light and
blue-400 in dark, kept palette steps, a step apart from `info` (blue-700, blue-300) so a bar is not
read as a status. It sits on the `muted` track and reads 4.82:1 on it and 5.26:1 on the page in
light, 5.73:1 and 7.51:1 in dark, above the 3:1 of WCAG 1.4.11; `tokens.test.ts` holds the pairs.

**Never a colour inside a class string.** Outside the roles and the kept scales, the one road left
for a literal is an arbitrary value — `bg-[#eb5a47]`, `ring-[var(--x)]`, or a colour later in the
value, `shadow-[inset_2px_0_0_#eb5a47]`. ESLint refuses it (`no-restricted-syntax` in
[`eslint.config.js`](../eslint.config.js), held by `tests/lint/colour-literal.test.ts`); a consumer
copies the two selectors. What it refuses, anywhere inside the brackets: a hex, a colour function
(`rgb`, `hsl`, `hwb`, `lab`, `lch`, `oklab`, `oklch`, `color`) and a palette step
(`var(--color-red-500)`); and, right after the bracket, any `var(--…)` too, because a value that is
only a colour is a utility waiting to be written (`bg-primary`). What stays legal, later in a
value:

- **A role variable**, `var(--color-info)` or `var(--info)`. A shadow, a gradient or a `color-mix`
  has no utility that spells it, and the variable still points at the role, so the colour has one
  home and follows both themes. CodeBlock's gutter bar is `shadow-[inset_2px_0_0_var(--color-info)]`.
  A whole-value `bg-[var(--color-info)]` is still refused: write `bg-info`.
- **Black or white at an alpha**, `oklch(0_0_0/0.06)`, `oklch(1_0_0/0.1)`: the ink of a shadow and
  of the hairline a dark surface takes. It is no role's business, and Tailwind's own shadows are
  the same ink. Any other colour function stays refused, and so does this one right after the
  bracket.

The Button's hover step, a `color-mix` of two roles, names no colour of its own and stays legal.
The rule reads class strings in `.ts` and `.tsx`; an arbitrary property (`[color:#fff]`) is not a
class with a bracketed value and is not covered.

There is no TypeScript copy of these values. A caller that needs one as a string reads it from the
document with `getComputedStyle(element).getPropertyValue("--foreground")`, or writes
`var(--foreground)` and lets CSS resolve it. A second copy in TypeScript is a second thing to keep
true, and the stylesheet is the only one that paints.

### The palette

The scales come from Tailwind, at Tailwind's values, and are never restated here. The `@theme`
block in `styles.css` keeps eighteen and closes the rest with `--color-<family>-*: initial`:

| Kept | Closed |
| --- | --- |
| `neutral` · `red` · `orange` · `amber` · `yellow` · `lime` · `green` · `emerald` · `teal` · `cyan` · `sky` · `blue` · `indigo` · `violet` · `purple` · `fuchsia` · `pink` · `rose` | `slate` · `gray` · `zinc` · `stone` · `mauve` · `olive` · `mist` · `taupe` · `black` · `white` |

**`neutral` is the base every grey role is spelled from.** `--muted-foreground` is
`var(--color-neutral-600)` in light and `var(--color-neutral-400)` in dark, so the themes repoint
roles to different steps instead of carrying two sets of literals. A role that needs a grey takes
the nearest step that clears its contrast; it does not add a loose grey literal beside the scale
(an `oklch()` with chroma under 0.01), and `tests/theme/tokens.test.ts` fails if one appears.
Three values stay literal because they are not steps: pure white (`background`, `card`, `popover`
in light), the translucent white strokes of the dark theme (`border`, `input`, `sidebar-border`),
and the black scrim `overlay`. One grey is a sanctioned literal: the charcoal of `primary` and
`sidebar-primary` (#206), a tinted grey from zinc, which is closed. The test pins both roles to its
two values. The selection blue (#246) is the other sanctioned literal: `#1e6af1` falls between
blue-600 and blue-500, so no step of the kept blue spells it. The test pins both of its values and
holds the dark one to its derivation (the light blue mixed 62% with white).

**The seventeen hues are for data, not for controls** — a chart series, the colour a user picks
for an annotation class — which is where a role has nothing to say. They compile as utilities
(`bg-red-500`, `text-emerald-700`) in every consumer. A component in this package never uses
one: it paints with the role, so a status is `text-destructive`, never `text-red-600`.

**One exception: CodeBlock's syntax highlighter** (`src/components/code-block.tsx`, `TOKEN_CLASS`),
decided by the maintainer in [#113](https://github.com/Robomous/ui-core/issues/113). A syntax hue
is categorical: it tells a string from a keyword and says nothing a role could, since no purpose
("success", "warning") is behind it, and a role such as `--syntax-string` would be a pigment under
a purpose's name (*Adding a token* refuses that). So the highlighter spells five kinds with a
light and a dark step:

| Kind | Light | Dark |
| --- | --- | --- |
| `string` | `text-emerald-700` | `dark:text-emerald-400` |
| `number`, `tag` | `text-sky-700` | `dark:text-sky-400` |
| `keyword` | `text-pink-700` | `dark:text-pink-400` |
| `fn` | `text-violet-700` | `dark:text-violet-400` |

`comment` is `text-muted-foreground`, a role. Contrast was measured against the code surface
(`bg-background`, so white in light and `neutral-950` in dark), WCAG 2 ratios computed as in
`tests/theme/contrast.ts`: emerald 5.37:1 and 10.24:1, sky 5.85:1 and 9.07:1, pink 5.89:1 and
7.17:1, violet 7.29:1 and 6.94:1, light and dark. All reach 4.5:1. A marked line tints the surface
with `info`, `success`, `destructive` (at 10%) or `warning` (at 15%, the targeted line of a
referenceable block), and there the pairs are tighter: in light, `emerald-700` reads 4.45:1 on a
removed line and 4.34:1 on a targeted one, the one gap, held at 4.3:1 by the test rather than
hidden. The exception is a list of one file in `tests/theme/tokens.test.ts`, so a second component
that names a step fails there, and a change to the five steps above is re-measured there.

Tailwind emits a scale's variable only when something uses it, so `--color-neutral-*` reaches
every consumer's `:root` through the roles, and `--color-rose-500` appears once a class or a
`var()` names it.

### Text contrast

**Every ink role reaches 4.5:1 (WCAG 1.4.3) on every surface a component paints it over, in both
themes**, apart from the maintainer's exceptions listed at the end of this section, and
`tests/theme/tokens.test.ts` resolves the stylesheet and fails if one drops under.
The pairs it holds are each `-foreground` on its surface, status ink on its `-surface`,
`muted-foreground` on `background`, `card`, `popover`, `secondary`, `accent`, `sidebar`, the
`muted/40` and `muted/50` tints and a checked option's `primary/5`, and `destructive` on itself at
`/10` (`/20` in dark) over each page surface, and on its hover tint (below), and the destructive
Button's `destructive` on its own tint, at rest and on hover (below), and
`selection-foreground` on `selection`, at rest and on the hover mix a checked control wears, and
`selection-ink` on FilterBar's `selection` tint and its hover step over every page surface.
`selection` itself is held at 3:1 against every surface a control sits on (4.39:1 on `muted` in
light is the tightest), because the fill is what says the control is on (WCAG 1.4.11).

Two light-theme values were moved to clear the line (#60;
[MIGRATION-0.7](MIGRATION-0.7.md), section 2, records the change for consumers). Dark was already
over it. `muted-foreground` is `neutral-600` (`#525252`), 7.03:1 on `#f3f3f3`, its worst pair.
`destructive` is `red-700` (`#c10007`), 5.33:1 on its own `/10` tint.

Each is a step of the scale, not a mix of two: a `color-mix` between 500 and 600 would clear 4.5:1
too, but Tailwind's compile adds an `@supports` fallback for it to every consumer's `:root`, for a
grey. `destructive` is the ink, the ring, the border and the destructive Button's tint, so one
darker role fixes the Badge, the Button, the error text and the destructive menu item together.

**The destructive hover is held too (#139).** It is the tightest destructive pair, the role over a
heavier share of itself, and at `/20` it read 4.38:1 on the white page in light. The Badge's link
steps to `/15` in light and `/25` in dark: 4.84:1 on `background` and `card` in
light (4.64:1 on `sidebar`, the tightest), 6.30:1 on `background` and 5.43:1 on `card` in dark.
Dark `destructive` moved from red-400 to red-300, the step `success`, `warning` and `info` already
take there: at red-400 the `/30` hover read 3.83:1 on a card, and no alpha could fix that, because
the rest tint (`/20`) was already only 4.63:1 there. At red-300 the rest tint reads 6.16:1, and
the border of an invalid control (`/50` of the role) reaches 3.24:1 on a card where it read
2.43:1, so it clears the 3:1 of WCAG 1.4.11. One pair stays under the line: a light hover on a
solid `muted` or `accent` well reads 4.46:1 (a destructive Badge link hovered on a grey well, not
on a page, card, popover or sidebar). The destructive Button wears the tint since #298 (*Action
hierarchy*): `destructive` ink on `/10` of itself, 5.30:1 on the light page, and `/20` in dark,
7.20:1; its hover steps to `/20` in light and `/30` in dark, 5.50:1 in dark.
`tests/theme/tokens.test.ts` reads the Badge's hover step from `badge.tsx` and the Button's steps
from `button.tsx`; `tests/browser/destructive-hover.spec.ts` measures the hovered Button in a real
browser in both themes.

**The exceptions (#298).** The maintainer chose the soft destructive Button, a tint of
`destructive` under `destructive` ink, over the solid one, knowing that two of its pairs read under
4.5:1. They are recorded here and nowhere else in prose:

| Pair | Light | Dark |
| --- | --- | --- |
| The destructive Button's label, hovered (`/20`, `/30` in dark) | 4.38:1 on the page, a card or a popover; 4.21:1 on `sidebar` | 5.50:1, passes |
| A count Badge's digits in a destructive Button (`/18` wash) | 3.84:1 at rest, 3.25:1 hovered | 4.87:1 at rest, passes; 3.88:1 hovered |

Every rest label passes: the Button's label reads 5.30:1 in light and 7.20:1 in dark. Each failing
pair is held at a floor, its measured value rounded down, in one table,
`CONTRAST_EXCEPTIONS` in `tests/theme/contrast-exceptions.ts`, which `tokens.test.ts`,
`badge-contrast.test.ts`, `destructive-hover.spec.ts` and `badge-pocket.spec.ts` all read, so a
pair cannot drift further and every other pair keeps 4.5:1. An exception leaves the table when its
pair clears 4.5:1 again; a new one needs the maintainer and an issue.

### Where the brand is

Robomous orange — `oklch(0.663 0.205 39.9)`, `#F5580B` — is identity: a wordmark, a styleguide
swatch. It is declared as `--brand` in both themes and **exposed as no utility**. There is no
`bg-brand`; identity UI reads `var(--brand)` directly. At 3.34:1 on `background` it clears 3:1 for
large marks and misses 4.5:1 for body copy, which is one more reason it paints no control.

### Radius

**Every corner is named by the part's role (#290).** Four role radii in `styles.css` are the
contract, and a component writes its role's utility, never a step of Tailwind's scale or a pixel
value. The maintainer chose the values in a radius playground: **controls are rounder than the
surfaces that hold them**, on purpose, and a part inside a surface stays concentric with it, so it
is squarer than a free-standing control.

| Role | Utility | Variable | Default | Parts |
| --- | --- | --- | --- | --- |
| Mark | `rounded-mark` | `--radius-mark` | 4px | Badge, Kbd, Checkbox, a chip or a pill (Combobox, FilterBar, FilterParams), the toast's X, a Button of size `xs` or `icon-xs`, Item's media, a Breadcrumb link's focus |
| Control | `rounded-control` | `--radius-control` | 10px | Button, Input, Textarea, Select's trigger, the Combobox field, Toggle and ToggleGroup, InputGroup, NumberStepper, ButtonGroup's field and text, a Tabs list, Tooltip, the Slider's value, the Switch, Item, Snippet, Attachment, a SortableList item, Empty's icon tile, a sidebar row, Skeleton |
| Surface | `rounded-surface` | `--radius-surface` | 8px | Card, Accordion, Alert, Field's choice card, Popover, HoverCard, a menu, Select's and Combobox's lists, Command, CodeBlock, Empty, a table's card, SortableList, AttachmentGroup, Toast, the floating and inset Sidebar |
| Overlay | `rounded-overlay` | `--radius-overlay` | 8px | Dialog (and CommandDialog), Drawer, Sheet |

- **Nested corners are concentric**: a part in its parent's corner takes the parent's role less the
  inset, never below 0, written as that arithmetic so it follows a retuned role:
  `rounded-[max(0px,var(--radius-surface)-4px)]` for a menu row 4px inside its menu (4px at the
  default). The same rule draws a tab trigger (the list's less 3px), the filled InputGroup's pills
  and buttons (less 2px), the outline InputGroup's buttons (less the 5px that its border and the
  addon's padding hold them in), the joined pieces of a ButtonGroup field and NumberStepper (less
  the 1px border), a chip's remove button, Attachment's media tile, Snippet's and CodeBlock's
  buttons, a Kbd in a Tooltip, a sidebar row's action and badge, the Switch's key, the Slider's
  block and a `count` Badge in its host. A part flush with its parent's edge takes the parent's role
  on that edge (Card's header, footer and cover image, Dialog's footer).
- **An overlay on the screen's edge** rounds only the corners that face the page and keeps the
  edges flush with the screen square: a Sheet from the right is `rounded-l-overlay`, the Drawer's
  bottom sheet `rounded-t-overlay`, the sidebar's edge tab `rounded-r-control`.
- **Joined groups keep their inner corners square**: ButtonGroup, ToggleGroup with `spacing={0}`
  and NumberStepper round only their outer corners, to the control's radius.
- **A control at 20px is a mark.** A Button of size `xs` or `icon-xs` and the sidebar group's 20px
  action sit beside a Badge at a Badge's height; a control's 10px would make them pills.
- **The Switch is a capsule** (#294, "Tecla"): a trough with a hairline edge, 36×20 (`sm` 28×16),
  holding a raised key 2px inside it. The trough is a control, and at 20px tall 10px is half its
  height, so its ends are round; the key, the trough's corner less the 2px inset, is a circle.
  The maintainer accepted it as the consequence of the role. It stays a capsule only while
  `--radius-control` is at least half the trough's height (10px, 8px at `sm`); an app that sets it
  lower gets a rounded-square trough and key.
- **The Slider is a control** (#297, "Fija"): its trough is `rounded-control` and holds a raised
  block 3px inside it (its hairline 2px inside), each corner the trough's less the inset (7px and
  8px at the default), and a 2px handle that is half a mark, like a track.
- **A track is half a mark** (`rounded-[calc(var(--radius-mark)/2)]`, 2px): Progress, ScrollArea's
  thumb, ResizeHandle's line and grip, Drawer's handle, Empty's bars.
- **DataTableFrame is the one corner derived from what it holds**: the table's card keeps a surface's
  corner and the tray's is that plus its 8px padding (`rounded-[calc(var(--radius-surface)+8px)]`,
  16px), so the two curves share a centre.
- **A circle stays only where the circle is the meaning**: RadioGroup's indicator, Avatar,
  LoadingDots, Spinner.
- **Pending: Calendar.** Its open redesign (PR #286) draws round days and a pill-shaped range
  band; whether they follow the roles is for the maintainer to decide before either merges.
- **Focus rings follow the shape**: they are box-shadows (`focus-ring`, `focus-ring-soft`,
  `focus-ring-field`), never an `outline` or a clip.

**The roles are in `@theme`, not `@theme inline`**, so `rounded-control` compiles to
`border-radius: var(--radius-control)` and every side utility (`rounded-t-overlay`,
`rounded-s-mark`) is generated too. Each is a fraction of `--radius` (`0.5rem`): mark × 0.5,
control × 1.25, surface and overlay × 1. An app retunes them after the import:

```css
:root {
  --radius: 0.375rem; /* every corner, in proportion: 3, 7.5, 6 and 6px */
  --radius-control: 6px; /* one role alone; its concentric parts follow */
}
.dense-panel {
  --radius-surface: 4px; /* a role inside one subtree */
}
```

**`--radius` retunes the roles on `:root` only.** The roles are declared on `:root` and resolve
there, so a `--radius` set on a subtree moves Tailwind's `rounded-md` inside it (that utility
reads `--radius` where it is used) but not a component's `rounded-control`. To retune the
components inside one subtree, set the role variables there (`--radius-control`,
`--radius-surface`…); their concentric children follow. `--radius: 0` on `:root` squares every
corner. `cn` knows the four role utilities
(`src/lib/utils.ts`, compiled by `pnpm cn:tables` from `scripts/cn-config.ts`), so a caller's
`rounded-full` on a part replaces its `rounded-control`; an app that merges classes with its own
tailwind-merge adds the four names to its `theme.radius` the same way.

**Tailwind's `rounded-sm` … `rounded-4xl` are the app's.** They stay in order and derive from
`--radius` in `@theme inline` at Tailwind's own proportions (× 0.5, 0.75, 1, 1.5, 2, 3 and 4: 4,
6, 8, 12, 16, 24 and 32px, Tailwind's stock values), for an app's own layouts. No component uses
them, and their values say nothing about a role: `rounded-md` is not a control. `rounded-full` is
for the circles above, and `rounded-xs` is Tailwind's own 2px, kept for the Tooltip's arrow.

The other arbitrary values that remain in `src/components/` are geometry, not radius or type: a
`max-w-[calc(100%-2rem)]`, a `translate-y-[calc(-50%_-_2px)]`, a `p-[3px]` on a tab list. Each is
a one-off measurement with no scale to belong to.

## Status vocabulary

Four statuses — `success`, `warning`, `info`, `destructive` — each a pair of roles spelled from
Tailwind's palette: the **ink** and the **surface** it sits on.

| Status | Ink (light / dark) | Surface (light / dark) |
| --- | --- | --- |
| `success` | `green-700` / `green-300` | `green-50` / `green-950` |
| `warning` | `amber-700` / `amber-300` | `amber-50` / `amber-950` |
| `info` | `blue-700` / `blue-300` | `blue-50` / `blue-950` |
| `destructive` | `red-700` / `red-300` | none: `/10` of itself, `/20` in dark |

Ink on its surface clears 4.5:1 in both themes (green in light is the tightest, 4.72:1). One way
to use each:

| Need | Write |
| --- | --- |
| A chip | `<Badge variant="success">` |
| A soft panel or state surface | `bg-success-surface text-success` |
| A solid mark — a dot, a timeline cell | `bg-success` |
| An icon or a run of inline text | `text-success` |
| A stroke, where the stroke is the whole mark | `border-success` |

The role's value flips between themes on its own, so no `dark:` restatement is needed at a call
site. After this migration application code does not know that success happens to be green; it
knows the word.

**Colour is never the only signal.** Every status carries a redundant channel — a word, an icon, a
shape — and status is never a stroke on a container: a status `Badge` keeps `border-transparent`
and says it with the surface and the ink.

Every component with a status state wears the same pair: the Badge's status variants, a
destructive menu item under focus, a failed `Attachment`'s media, and the Toaster's typed toasts (`toast.success`, `toast.error`…).
The destructive `Button` wears it too since #298, as an action: the tint and the ink, with a deeper
tint on hover (*Action hierarchy*).

The `Alert` is the exception, because it is panel-sized: it wears no surface at all. A neutral
hairline, the title in the foreground, the description muted, and the status ink on the icon only.

### The Badge's status variants

`success`, `warning` and `info` share one recipe: the status's surface role, its ink role, and
a `/15` step of the ink for the anchor hover. Focus is the catalog's one ring, not the status's. `destructive`
has no surface role: it wears the destructive tint — the role over `/10` of itself (`/20` in
dark), with a `/15` hover (`/25` in dark) — as does every other destructive variant or state but
the Button's. `quiet` is `muted` — a state that exists without asking for attention. Geometry is
untouched by every status variant.

### The Badge's `count` variant (#243)

A number, or a short word such as `New`, that belongs to the control it ends. It is a variant
rather than the Badge's new default because the other variants have a life of their own (a chip in
a row, a status, a link) where the host's ink does not exist, and because changing `default` would
move every Badge in every consumer.

**The colour is the host's.** `count` paints no colour of its own: its ink is inherited and its
surface is `bg-current/14`, a wash of that ink (`/18` on a solid Button, where a lighter wash
vanishes; `/8` in a destructive menu item, whose own `/10` tint leaves the usual wash 4.15:1).
It follows every Button variant, hover, selection and theme with no restatement. A highlighted
menu item repaints its descendants with `accent-foreground`, the ink the badge already wears,
which is what erased a `default` Badge there. An inactive tab dims its label to 60% and a wash of
that read 4.30:1, so the count there takes the full `foreground`. `tests/theme/badge-contrast.test.ts`
holds every host pair at 4.5:1 from the stylesheet and `tests/browser/badge-pocket.spec.ts`
measures them in a browser.

**The geometry is a pocket.** 20px tall, 11px type (the other variants' is 10px), 6px of side
padding, a mark's 4px radius, and 8px to the label in a Button (the others sit 4px away). As its
host's last child it sits at the trailing edge with the same inset above, below and after it (4px;
3px in a Button `xs` or `sm`), and its radius is the host's minus the inset, never below 0, so the
two curves are concentric (*Radius*; at the default radii 6px in a Button or a sidebar row, 7px in
an `sm` Button, 4px in a tab, 1px in an `xs` Button and square in a menu item).
The host gives up its end padding with one `has-[>[data-slot=badge][data-variant=count]:last-child]`
rule (`Button`, `TabsTrigger`, `DropdownMenuItem`, `ContextMenuItem`, `SidebarMenuButton`), and the
badge steps its height and type to the host's size. Anywhere else, including a table cell, it is a
chip with a mark's 4px corner. A `link` Button holding a Badge does not underline on hover: an
underline propagates into the badge's text and a child cannot opt out of it, so the label dims to
`text-primary/80`.

## Action hierarchy

Six Button variants, one intent each: `default` (the one dominant action in a view), `outline`,
`secondary`, `ghost`, `destructive` (the action that ends something), `link`. Sizes are `default`,
`xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm` and `icon-lg`.

**`default` is lit from inside (#206).** No border and no outer shadow: the role fills it flat, an
inset 1px light (white at 16%) sits along the top edge and an inset shade (black at 24%) along the
bottom. Pressing swaps them, so the button sinks; the hover mixes the role 12% toward
`--background`, lighter in light and darker in dark. The ink reads 15.3:1 at rest and about
10.6:1 on hover in light; `tests/theme/tokens.test.ts` reads the hover mix from `button.tsx`. A
caller's `bg-*` still recolours it; `shadow-none` removes the light and the shade. Focus is the
catalog's one ring.

**A Button does not submit a form unless asked.** A native `<button>` renders `type="button"` by
default; `<Button type="submit">` is the explicit opt-in. With `asChild` the child keeps its own
semantics and no `type` is forced onto it. `tests/components/button.test.tsx` holds all three.

**`destructive` is soft: the status tint, with the role as its ink (#298).** It wears what a
destructive Badge or menu item wears, `bg-destructive/10 text-destructive` (`/20` in dark), and its
hover deepens the tint to `/20` (`/30` in dark). It replaced the solid `bg-destructive
text-destructive-foreground` of #204. It reads closer in weight to `secondary` than to `default`,
so `default` stays the one solid action in a view, and the red, the word and the place in a dialog
footer or a danger zone carry the warning. Focus keeps the soft focus's width and swaps its role:
the edge turns `destructive` at 40% and the 3px ring is `destructive` at 20% (40% in dark), never
the neutral ring around a red label. In light the hovered label reads 4.38:1, below 4.5:1, by the
maintainer's choice (*Text contrast*). A caller that needs the old solid action writes a variant of
its own (MIGRATION-0.7). In a dense list where the action repeats on every row, prefer a `ghost`
icon button with a destructive menu item, or one destructive action after selection.

**Inside an Alert, the action is `secondary` at `size="sm"`, and the dismiss icon stays `ghost`.** The
Alert has no fill, so the quiet filled button reads as an action without taking the page's `default`
and without a second border beside the alert's hairline.

**A status is not a step in the action hierarchy.** There is no `success` Button; a saved form
reports itself with a toast or a Badge while its button stays `default`.

## Status and feedback

- **Badge** — a state belonging to a row, a card or a heading, that stays on screen.
- **Alert** — a condition about the surface the reader is looking at, in place. A plain
  `default` plus four status variants (`info`, `success`, `warning`, `destructive`) that colour
  only the icon.
- **Toaster** and `toast` — the outcome of something the reader just did.
- **Progress** — how much of a known quantity is done, or a loop while the quantity is unknown.
  No polarity, no variant: `type` changes the drawing (bar, segments, ring), never the meaning. It
  forwards its `value` to the Radix root so `aria-valuenow` is announced with nothing asked of the
  caller, and with `announce` it speaks stage changes in a polite region of its own.

## Surfaces, borders and focus

`background` is the page; `card` holds content that sits in place; `popover` holds anything that
floats and closes; `muted` recesses. Elevation is a ring plus a resting shadow, never a coloured
border. A menu, select or combobox paints on `popover` and follows the page from light to dark,
like Popover: no popup carries a `dark` class of its own. Until 0.7 their content forced one; the
maintainer chose to drop it ([#100](https://github.com/Robomous/ui-core/issues/100)), and
`tests/browser/popup-theme.spec.ts` holds every popup to the page's `popover` in both themes. The
tooltip is `bg-foreground text-background`, which flips by construction.

The base layer applies `border-border` and `outline-ring/50` to every element — the outline's
**colour only**. Focus geometry belongs to the component, and the stylesheet declares no
`:focus-visible` rule, because one blanket declaration is how thirteen components' rings were once
overridden at once. `tests/theme/tokens.test.ts` asserts that absence.

**Three focus recipes, chosen by what the part is and whether it has a border to darken.** Each is
a utility defined once in `styles.css`, and the soft one has a blue form for the selection controls.
Never `ring-*` by hand.

- **A field** (Input, Textarea, InputGroup in both variants, a ButtonGroup holding an Input,
  NumberStepper, the Combobox field, Composer) wears the **field focus**, the same in both themes:
  the edge, the border, goes to `--focus-edge`, the full `--ring-soft` (`neutral-400` in light,
  `neutral-500` in dark), and a 3px ring of `--focus-halo`, `--ring-soft` at 30%, sits attached
  outside it with no gap. There is no inner line.

  | | Light | Dark |
  | --- | --- | --- |
  | Edge, `--focus-edge` | `--ring-soft`, `neutral-400` | `--ring-soft`, `neutral-500` |
  | Ring, `--focus-halo` | 3px of `--ring-soft` at 30% | 3px of `--ring-soft` at 30% |

  It is the `focus-ring-field` utility (`ring-(length:--focus-halo-width) ring-focus-halo`) beside
  `focus-visible:border-focus-edge`. The three roles hold exactly the values of the soft focus
  below, so a field and a `Select` focus alike; they stay roles so the field focus can be tuned on
  its own. It was a quieter cut once (#270, "Línea": an edge mixed into `--input`, a 2px ring at
  26% and a 1px one at 40% in dark); the maintainer later chose the focus of the reference image
  (#278, "Contorno") and the quieter cut went. The opt-in `filled` `InputGroup` has no border to
  darken and wears the ring with a 1px inset line of `--focus-edge` (`focus-line-soft`, which keeps
  the name it had as the soft focus's line). It is the one field that draws an inner line; the
  Slider (#297), which has no border either, draws the same.
- **A part that darkens its own border on focus and is not a text field** (Select, Field cards,
  Button, Toggle, Badge) wears the **soft focus**: the border takes `--ring-soft` and a 3px ring of
  it at 30% sits outside. It is the `focus-ring-soft` utility (`ring-3 ring-ring-soft/30`) beside
  `focus-visible:border-ring-soft`; the two are always written together, and `tokens.test.ts` fails
  when one appears without the other. `--ring-soft` is `neutral-400` in light and `neutral-500` in
  dark. The destructive Button keeps the width and swaps the role (#298): its edge is
  `border-destructive/40` and its ring `ring-destructive/20` (`/40` in dark), so a red label is
  never framed in grey. On the page the edge reads 2.23:1 and the ring 1.47:1 in light; in dark the
  edge and the ring composite to one band of 2.49:1.
- **A selection control** (Checkbox, RadioGroup, Switch) wears the soft focus
  **in the selection blue** (#246, the maintainer's *Halo*): the edge turns `--selection` and a 3px
  glow of it sits outside, at 30% (34% in dark, where 30% fades more). It is the
  `focus-ring-selection` utility (`ring-3 ring-selection/30 dark:ring-selection/34`) beside
  `border-selection` under the same variant; `tokens.test.ts` fails when one appears without the
  other. On a checked control the edge is already the fill, so the glow is the only change. Hover
  draws no edge change (the maintainer's note); only a checked control's fill takes 10% of
  `foreground` (darker in light, lighter in dark), its edge with it.
- **The Slider** (#297, the maintainer's *Fija*) wears the field focus of a field with no border
  to darken, as the `filled` InputGroup does: while a thumb has keyboard focus, the row draws a 1px
  line of `--focus-edge` inside (`focus-line-soft`, on the root's `::after`, so it lies over the
  block) and the `focus-ring-field` halo outside; the handle turns firmer and grows 1.43 times. An
  invalid slider keeps a destructive line, and its halo turns `ring-destructive/30` on focus. A
  hover is the fields' `field-hover` veil over the trough, absent while focused, disabled or
  invalid. There is no blue.
- **A part with no border to darken** (Tabs, Accordion,
  Breadcrumb, Sidebar, Attachment, ScrollArea, DataTable's card, CodeBlock, Item, FilterParams, Toast,
  ResizeHandle, FilterBar's chip) wears the **opaque focus**: a 2px ring of `--ring`
  (`neutral-500` in both themes), the `focus-ring` utility (`ring-2 ring-ring!`). It is
  `!important`, so nothing recolours it while it is focused.

Where focus lands on one element and the ring is drawn on another, the same utility rides the
variant that carries it: `group-focus-visible/checkbox:focus-ring-selection` (Checkbox, Switch,
RadioGroup), `group-focus-visible/resize-handle:focus-ring` (the line inside ResizeHandle), `has-[:focus-visible]:focus-ring` (Attachment, ScrollArea,
DataTable, CodeBlock),
`has-[[data-slot=input-group-control]:focus-visible]:focus-ring-field` (InputGroup, in both its
variants), `has-[>[data-slot=input]:focus-visible]:focus-ring-field` (a ButtonGroup holding an
Input) and
`has-[[data-slot=composer-textarea]:focus-visible]:focus-ring-field` (Composer, whose textarea
keeps its own slot) and `focus-within:focus-ring-field` (Combobox chips). A part that must not draw it (an `Input` inside an
`InputGroup` or a `ButtonGroup`, whose group draws it) writes `ring-0`.

**One hover for every field (#272, "Velo").** A text field answers the pointer with a faint veil,
not a darker fill: `--field-hover`, `--foreground` at **2.5%** in light and **3.5%** in dark, drawn
by the `field-hover` utility as a `background-image` layer (`linear-gradient(var(--field-hover),
var(--field-hover))`) over the field's own fill. It is the same hover on `Input`, `Textarea`, the
`Select` trigger, `InputGroup` in both variants, a `ButtonGroup` holding an `Input`,
`NumberStepper`, the `Combobox` field and `Composer` (through its `InputGroup`). Three properties follow from it being an image layer:

- **It tints and does not darken.** It works over any resting fill (`input/20`, `muted`, a
  disabled half-fill) and leaves the fill's role alone, so there is no per-fill hover colour to
  keep in step. Fields used to disagree: the filled compounds mixed 4% of `--foreground` into the
  fill, `Select` changed in dark only, and `Input` and `Textarea` did nothing.
- **It is instant.** Hover is too frequent to animate. `background-image` is not in
  `transition-colors`, which every field carries for its focus, so the veil appears at once while
  the border and ring still ease; never add it to a transition.
- **It is absent when the field is not offering itself**: while it is focused (`focus-visible`, or
  `focus-within` or a focused control inside a compound), disabled, or invalid (`aria-invalid`, or a
  compound that holds an invalid control). A read-only field may show it. The pills inside a
  compound keep their own hover; the veil is on the field behind them.

Each field writes it behind `hover:` with those exclusions
(`hover:not-focus-visible:not-disabled:not-aria-invalid:field-hover`; a compound spells them with
`not-has-[...]`). An `Input` or `Textarea` that sits inside a group paints nothing of its own, so it
sets `bg-none!` and the group draws the one veil. `tests/theme/tokens.test.ts` holds the role in
both themes, the utility and the parts that wear it, and `tests/browser/field-hover.spec.ts`
measures the veil per theme on each field, absent when focused, disabled or invalid, and not
transitioned.

**Every field has one surface (#278, "Contorno").** Fields once spoke two colour languages: `Input`,
`Textarea`, `Select` and the outline `InputGroup` were a near-transparent fill with a 1px edge, and
the compounds from #264 (the filled `InputGroup`, a `ButtonGroup` holding an `Input`) were a `muted`
well with an inset line, lifted pills and foreground prefixes. The maintainer chose **Contorno**
from the field-colour prototype: the first language, for all of them. The rule:

- **At rest, every field is a 1px `--input` border on the faint `input` tint**: `bg-input/20` in
  light (`#fafafa` on white) and `dark:bg-input/30` in dark (`#111111`), `rounded-control`. `Input`,
  `Textarea`, `Select`, `InputGroup`, a `ButtonGroup` holding an `Input`, `SearchInput`,
  `NumberStepper`, the `Combobox` field and `Composer` all measure the same fill and the same
  border, in both themes (`tests/browser/field-contorno.spec.ts`).
- **A compound is flat.** `InputGroup` (its default variant is `outline`) and a `ButtonGroup` that
  holds an `Input` have no `muted` well, no padding and no gap. The control inside paints no
  border, fill or ring of its own; the addons and the pieces are transparent, with no shadow or
  ring, and square inside the clip. The radius is the field's `rounded-control`, so the corners
  stay concentric.
- **Pieces are split by a 1px `--input` line.** In an `InputGroup`, a `segment` addon is closed off
  by `border-inline-end` (the start addon) or `border-inline-start` (the end addon). In a
  `ButtonGroup`, every flat piece but the first (the input, a `ButtonGroupText`, an `outline` or
  `ghost` button) has `border-inline-start`, and a `ButtonGroupSeparator` is not needed beside an
  input. The pieces at the two ends round their outer corners to `--radius-control` less the
  border, so they sit inside the border without a clip, which would also cut a focused button's
  ring.
- **Prefixes, suffixes and placeholders are `--muted-foreground`, everywhere**: `InputGroupText`,
  `InputGroupAddon`, `ButtonGroupText` beside an `Input`, and the placeholder of every control. A
  button inside the field is an action and keeps its own ink.
- **Focus, invalid and disabled belong to the whole field.** When the control inside has focus,
  the field's border takes `--focus-edge` and the field ring wraps it. `aria-invalid` on the
  control turns the border destructive and, on focus, the ring (3px of `ring-destructive/30`); the
  message stays in `FieldError`. A disabled control dims itself, as a lone `Input` does, and a
  disabled `ButtonGroup` fades its fill and border to half; the text of a prefix stays at full
  contrast, because it still has to be read. A click on the field, or on a plain prefix, focuses
  the input, as a label would. A button inside is its own Tab stop and shows its own ring.
- **Numbers are tabular.** An `Input` of `type="number"`, or of `inputmode` `numeric` or `decimal`,
  sets `tabular-nums` through its own attribute (`[&[inputmode=numeric]]:tabular-nums`), so
  `InputGroupInput` and `NumberStepper` inherit it; `Composer`'s count and the Slider's value
  (`slider-value`) are tabular too, so digits do not shift as they change.

A group of buttons alone is not a field and keeps its shared borders: every `ButtonGroup` rule is
behind `has-[>[data-slot=input]]`.

**`InputGroup` has a `filled` variant, an opt-in (#264, #278).** `variant="filled"` is the Relleno
compound field the maintainer chose before Contorno: a `muted` fill held by a 1px inset line of
`--input`, with no border and a 2px inset (a control's `rounded-control`), where a `segment` addon
and a `ghost` `InputGroupButton` sit as inset pills (`bg-background`, `shadow-xs` and a 5%
`ring-foreground` hairline; lighter than the fill in dark), their corner the field's less the
inset. It has no border to darken, so it draws the field ring with a 1px inset line of
`--focus-edge`. It is the default no longer: it does not match the surface
`Input` and `Select` share, so choose it only for a field whose addons are the point and which
does not sit in a form of text fields. The text on a segment is `--muted-foreground` there too.

**An invalid field is red and nothing else.** It draws no ring at rest, only its destructive border
(`/50` of it in dark). On focus the ring turns destructive too
(`aria-invalid:focus-visible:ring-destructive/30`), so a red border is never framed by a grey ring.
It is the 3px ring the soft focus drew, whatever the field focus's width: a field that wears the
field ring restores it with `aria-invalid:focus-visible:ring-3` (and the `has-` and `focus-within`
spellings of the compound fields and the Combobox), so an invalid field looks as it did before the
field focus, and `tests/browser/focus-ring.spec.ts` holds it at 3px and `/30` in both themes.
The label and the value keep their own colour; only `FieldError` is red. A Checkbox, Switch or Radio
has no field border to carry this, so an invalid one keeps its destructive ring at rest (an
unchecked Checkbox or Radio, and any Switch, a destructive edge too; a checked Checkbox or Radio
keeps its fill as its edge); on focus the edge stays as it was and the glow turns
`ring-destructive/30`, never a blue glow around a red edge.

**The soft focus, and the field focus that has its values, are below 3:1 on purpose.** WCAG 1.4.11
asks 3:1 of a focus indicator, and the soft focus does not reach it: it follows the design
reference the maintainer supplied (2026-12-06), a border `#a0a0a0` and a ring `#e4e4e4` measured on
the image, rather than the opaque ring decided in [#93](https://github.com/Robomous/ui-core/issues/93). The border is the
indicator and the ring only frames it. The exception is the maintainer's, it is recorded here so it
is not rediscovered as a bug, and the opaque focus above stays at 3:1 for every part that has
nothing else to show focus. Measured on the role values in `styles.css`:

| Surface the part sits on | `--ring-soft` light | `--ring-soft` dark | `--ring` (opaque) light | `--ring` (opaque) dark |
| --- | --- | --- | --- | --- |
| `background` | 2.52:1 | 4.18:1 | 4.73:1 | 4.18:1 |
| `card`, `popover` | 2.52:1 | 3.79:1 | 4.73:1 | 3.79:1 |
| `sidebar` | 2.42:1 | 3.79:1 | 4.53:1 | 3.79:1 |
| `muted`, `secondary`, `accent` | 2.31:1 | 3.19:1 | 4.34:1 | 3.19:1 |

**A read-only field drops even the ring (#210).** A read-only `Input` keeps the `--focus-edge`
border on keyboard focus and draws no ring, because nothing can be typed into it: the border alone
says where focus is, at 2.52:1 on `background` in light. A `ButtonGroup` around one does the same
(`has-[>[data-slot=input][readonly]:focus-visible]:ring-0`), and so does an `InputGroup`; the opt-in
`filled` one has its 1px `--focus-edge` line in the border's place and the same absence of the
ring. That is weaker than the soft focus above, and it is the maintainer's decision (2026-12-11),
not an oversight. It lives in `input.tsx` (`focus-visible:[&[readonly]]:ring-0`),
`input-group.tsx` and `button-group.tsx`; `Textarea` and `NumberStepper` do not take part.

The 3px ring at 30% of `neutral-400` over white is `#e3e3e3`, 1.28:1 against the page. The opaque
ring is held at 3:1 by `tests/theme/tokens.test.ts`; the soft border, which is the field edge too,
is held at 2.5:1 in light and 3:1 in dark so it cannot fade further.
`tests/browser/focus-ring.spec.ts` tabs to a representative set in a real browser, in both themes:
the opaque targets must draw one 2px band of 3:1 or more; the soft targets and the fields one 3px
ring at 30% of `--ring-soft` (or `--destructive` when invalid) beside the matching border or, for
the opt-in `filled` `InputGroup`, a 1px inset line of the same role and no border at all.
`tests/browser/field-contorno.spec.ts` measures every kind of field against the same fill, border,
prefix colour and focus.

**The selection focus is part of the same exception** (#246). The maintainer compared three ways of
drawing focus around the selection fill (*Halo*, a 3:1 light-blue outline held off by a band of
page, and a tinted plate behind the control) and chose Halo knowing it measures below 3:1. On an
unchecked control the blue edge carries it (4.79:1 in light, 7.80:1 in dark, on the page); on a
checked one the edge is the fill, so the glow is the only signal, and it is 3.14:1 (light) and
4.24:1 (dark) against the fill it surrounds. Measured on the role values:

| Surface the control sits on | Glow light (30%) | Glow dark (34%) | Edge light | Edge dark |
| --- | --- | --- | --- | --- |
| `background` | 1.53:1 | 1.84:1 | 4.79:1 | 7.80:1 |
| `card`, `popover` | 1.53:1 | 1.90:1 | 4.79:1 | 7.06:1 |
| `sidebar` | 1.51:1 | 1.90:1 | 4.59:1 | 7.06:1 |
| `muted` | 1.50:1 | 1.87:1 | 4.39:1 | 5.96:1 |

`tests/theme/tokens.test.ts` holds the glow at 1.5:1 (light) and 1.8:1 (dark) on the page and the
edge at 3:1, so neither can fade further, and `focus-ring.spec.ts` holds the 3px glow at 30% or 34%
of `--selection` beside a `--selection` edge in a real browser.

**The Slider's handle is below 3:1 on purpose too** (#297). The handle, the thin bar 6px inside
the end of the block, is `ring` at 45% at rest and 65% while the reader interacts (a fine
pointer's hover, keyboard focus, a drag, a finger down). WCAG 1.4.11 asks 3:1 of a graphic that
identifies a control's state, and the maintainer chose a lighter handle (the *Neutro* ink, over a
`muted-foreground` and a `foreground` one) knowing it measures below that. That rests on the value
being written as text in the row (`slider-value`): a caller who passes `showValue={false}` must
write the value elsewhere, beside the slider, or the exception no longer holds. Each thumb also
announces it (`aria-valuenow`, and `aria-valuetext` with the unit when `format` is given), and the
block's own end shows where it sits. Measured from rendered pixels in the built docs:

| | Light | Dark |
| --- | --- | --- |
| Handle at rest (`ring` at 45%), on the block | 1.82:1 | 1.61:1 |
| Handle interacting (`ring` at 65%), on the block | 2.49:1 | 2.00:1 |
| Label on the block (`foreground`) | 17.93:1 | 13.01:1 |
| Value on the trough (`muted-foreground`) | 7.17:1 | 7.31:1 |
| Value on the block | 7.81:1 | 5.26:1 |
| Invalid edge on the page | 6.42:1 | 6.11:1 |
| Block on the trough | 1.09:1 | 1.39:1 |

The block against the trough is a step of surface, not a boundary held to 3:1: its hairline and the
drop shadow carry the edge, and the value written as text says where it ends.
`tests/theme/tokens.test.ts` holds the handle at 1.8:1 and 2.4:1 in light and 1.6:1 and 1.95:1 in
dark, so it cannot fade further, keeps the interacting ink firmer than the resting one, and holds
the label and the value at 4.5:1.

**The resting field border is below 3:1 on purpose too.** `--input`, the 1px hairline of every
field at rest (Input, Textarea, Select, InputGroup, a ButtonGroup holding an Input), and the inset
line of the opt-in filled InputGroup, is `neutral-200` in light and white at 12% in dark. WCAG
1.4.11 asks 3:1 of the boundary that identifies a control, and this one is far from it. The
maintainer compared four options on the real components
([#150](https://github.com/Robomous/ui-core/issues/150)): this hairline, a `neutral-500` outline, a
tinted well with a `neutral-500` underline, and a `neutral-400` compromise. They kept the hairline.
A field is identified by its visible label above it, its `bg-input/20` fill and its placement in a
form, and it shows a darker edge and a ring as soon as it takes focus. The exception is the
maintainer's, recorded here so it is not rediscovered as a bug. Measured against the surface the
field sits on:

| Surface the field sits on | `--input` light | `--input` dark |
| --- | --- | --- |
| `background` | 1.26:1 | 1.28:1 |
| `card`, `popover` | 1.26:1 | 1.36:1 |
| `muted` | 1.16:1 | 1.39:1 |

The opt-in filled InputGroup draws the same line, over its `muted` fill, and is identified by the
fill as well: against the page the line reads 1.26:1 in light and, white at 12% composited over the
darker `muted`, 1.82:1 in dark. It meets the same floor as the hairline, and the exception is the
same one, not a second one.

A field must always carry a visible label (`FieldLabel` or `Label`); a placeholder alone does not
identify it. `tests/theme/tokens.test.ts` holds `--input` at 1.2:1 or more on the page in both
themes, and the filled field's line over `muted` too, so neither can fade further. A 3:1 border
would make the resting field darker than the focus edge (`--focus-edge`, which is `--ring-soft`),
so changing this decision means reworking the focus too.

## Typography

One family for prose, Inter, through `--font-sans`, bundled offline through
`@fontsource-variable/inter`. `font-heading` resolves to the same face and survives as a hook on
`h1`–`h4`.

`font-mono` is Geist Mono, declared as `--font-mono: "Geist Mono Variable", monospace` and bundled
the same way through `@fontsource-variable/geist-mono`. It marks machine-shaped content —
identifiers, hashes, measurements, a path, a commit — and prose never wears it. Applying it stays a
call-site decision: no base rule puts it on `code` or `pre`, because a `<code>` inside a sentence
is often prose about code rather than code.

Sizes come from Tailwind's scale; there is no custom type-scale token.

## State attributes

Radix sets `data-state="open|closed|active|…"` and `data-orientation="horizontal|vertical"`. Base
UI sets bare `data-open`, `data-closed`, `data-highlighted`, `data-empty`. Both set a bare
`data-disabled`. Two libraries, two spellings for one state — and a component here writes neither.

**shadcn's variant layer sits under all of it**, vendored in `src/theme/shadcn.css`. It declares
`data-open`, `data-closed`, `data-checked`, `data-unchecked`, `data-selected`, `data-disabled`,
`data-active`, `data-horizontal` and `data-vertical` so that each matches *both* spellings —
`[data-state="open"]` and a bare `[data-open]` — and excludes an explicit `"false"`. That last
clause is why the layer is load-bearing rather than convenient: `SidebarMenuButton` renders
`data-active="false"` for an inactive item, Tailwind's built-in `data-active:` variant matches on
presence alone, and without the layer every item would be styled active.

**Those variants are the spelling.** `data-open:`, never `data-[state=open]:`; `data-horizontal:`,
never `data-[orientation=horizontal]:`; `group-data-disabled/field:`, never
`group-data-[disabled=true]/field:`. One name covers the Radix surface and the Base UI one, so
Dialog and Combobox read alike and a component that changes libraries changes no class. A bracket
survives in exactly two places: a state the layer declares no variant for — Tooltip's
`data-[state=delayed-open]:`, DataTable's `data-[state=selected]:`, Sidebar's `data-[state=collapsed]:`
— and an attribute that is not a state at all, `data-[slot=…]`, `data-[variant=…]`, `data-[size=…]`,
`data-[side=…]`, `data-[collapsible=…]`.

The breadth is bought with specificity. `:where()` carries none, so `data-open:bg-accent` weighs a
single class where `data-[state=open]:bg-accent` weighed a class and an attribute. It still wins
over an unqualified utility, which Tailwind emits earlier in the layer, and it still loses to a
`group-`/`peer-` qualified rule. What changes is that `hover:`, `focus-visible:` and `disabled:`
now win on a property they share with it — which is the order a control wants: the pointer and the
focus ring are about the here and now, and the state is the background they play against.

ESLint holds this too: a state written in brackets for a name the layer declares
(`data-[state=open]`, `group-data-[disabled=true]`, `data-[orientation=vertical]`) fails
`pnpm lint` (`tests/lint/state-variants.test.ts`). The variant is also the more forgiving spelling:
`group-data-disabled/field:` dims a label under a bare `data-disabled=""` and under
`data-disabled="true"`, where the bracketed form needed the exact value.

**`Label` keeps an unnamed `group-`.** `Label` dims through `group-data-disabled:`, a group with
no name, where `FieldLabel` and `FieldTitle` read `group-data-disabled/field:`. That is a decision
(#109), not an oversight. `FieldLabel` is anatomy of `Field` and answers to that one parent.
`Label` is the bare label for a control with no `Field` around it, and it is meant to dim under
whatever disabled group the caller marks: `className="group"` plus `data-disabled` on the shared
parent, the recipe of the Label page and the `label/disabled-group` demo. A name would tie it to
one ancestor and stop that recipe from working. The cost is that any ancestor carrying `group` and
`data-disabled` dims the label, so mark a group disabled only when everything in it is. It is the
one place an unnamed `group-` is written on purpose; `tests/browser/label.spec.ts` holds it.

`shadcn.css` is never edited. Anything of ours — `cn-rtl-flip`, which the registry's components
name and shadcn defines nowhere — is declared in `styles.css` after the import.
`tests/theme/shadcn.test.ts` holds the copy identical to the installed package.

## Motion

An **enter** animation is free to play: the surface it introduces did not exist a frame ago. An
**exit** animation is not, and the difference is not taste. While an exit animation runs, Radix
keeps the closed surface mounted and its dismissable layer with it, so a press meant to open the
next menu is read as an interaction outside the closing one and swallowed.

**A surface whose trigger can be pressed again on the next frame leaves on the frame it is
dismissed.** That is `DropdownMenuContent` and `DropdownMenuSubContent`, `ContextMenuContent` and
`ContextMenuSubContent`, `PopoverContent` and `SelectContent`: none of them carries an exit
animation. The test for
each one gives any exit-animation utility a real `animation-name` and a live `getComputedStyle`, so
a surface that lingers fails the way it does in a browser — the next press does not land — and each
file first proves the fixture bites on that component before reading its absence as a pass.

A surface whose trigger *cannot* be pressed again straight away keeps its exit animation: a
dialog's, a sheet's, a drawer's, a tooltip's, a hover card's. The reader has to move a pointer or
find the trigger again, and the frames the animation costs are frames nobody was waiting on.
`TooltipProvider` defaults `delayDuration` to `0`.

A message that makes room for itself opens and folds rather than popping: `FieldError`'s row
animates `grid-template-rows` from `0fr` to `1fr` (200ms, `cubic-bezier(0.23, 1, 0.32, 1)`) and the
text fades and rises 4px a quarter of the way in, so the fields below slide instead of jumping. It
folds back in 140ms, keeping the last message on the page, `aria-hidden` and `inert`, until the row
is shut, and the `Field`'s gap is folded into the closed row so that mounting it moves nothing. A
caller that renders it only while invalid still gets the enter (`@starting-style`) but not the
exit, because the element leaves with the caller's condition. The message is a live region and
nothing here is the only carrier of the state: it is text. The browser test samples the next
field's position on every frame to prove the move is gradual.

**A control's change of state moves a little, and never ahead of the state.** Checkbox, RadioGroupItem
and Switch show their new state with a short transition on `clip-path`, `scale` and `opacity`, or
`transform`, never on layout: a tick revealed from the left (150ms), a radio dot scaling in from 0.6
with opacity (150ms), a switch's key sliding (180ms each way, with the trough's fill). The tick and
the dot use the strong ease-out, `cubic-bezier(0.23, 1, 0.32, 1)`; the key travels from one end to
the other, so it takes the strong ease-in-out, `cubic-bezier(0.77, 0, 0.175, 1)`, a physical key
that starts and lands. All stay under 200ms. Unchecking the tick and the dot is instant:
both are cut on the same frame. The motion is a transition, not a keyframe animation, so a
second press retargets it from where it is, and the indicator is always mounted, so a control that
renders already checked plays nothing. `aria-checked` and `data-state` are set before the first frame,
so the motion delays neither what a screen reader reads nor what a keyboard toggle does.
`tests/browser/state-motion.spec.ts` holds the curve, the durations, the instant uncheck and the
collapse under reduced motion.

**A slider glides on a keyboard step and follows a drag (#297).** A keyboard step, Home, End or a
controlled change moves the Slider's thumb and its block together, 150ms on the strong ease-in-out,
`cubic-bezier(0.77, 0, 0.175, 1)`: the thumb by a transform put back where it was and let go
(FLIP), the block by a transition of its `clip-path`. Both are interruptible: a step that lands
mid-glide starts from where the thumb is drawn. While a pointer drags nothing moves on its own; the
value follows the pointer 1:1, and a drag that starts mid-glide takes the thumb to the pointer at
once. The handle's colour and length change in 150ms. Under reduced motion the thumb does not
glide at all (the component reads the query) and the block's transition collapses with the rest.

**A press is felt by scaling the whole piece (#261).** A pointer-pressed Button scales to 0.97 from
its centre: 90ms in, 170ms out, `cubic-bezier(0.23, 1, 0.32, 1)`, on `scale` only (the colour and
shadow transitions keep their 150ms). It is `:active:not(:focus-visible)`, so a keyboard press
never animates: a key press is not the pointer feedback this is for. A Button
that is a menu trigger (`aria-haspopup`) stays still: Radix opens the menu on `pointerdown`,
which makes the page inert and ends `:active` that same frame, so the scale would be a one-frame
twitch, and the menu measures its trigger as it opens. The menu appearing is that press's
feedback. A `SplitButton` scales as one object, the root and never a half: its own
`data-pressed` is set on `pointerdown` on either half and held until the pointer is released and
at least 110ms, because CSS `:active` cannot carry a press that opens a menu. The menu stays
aligned (within 1px) with the chevron it opens from, scaled or not. A `ButtonGroup` of independent
buttons keeps the press per button. Under `prefers-reduced-motion` nothing scales (`motion-safe:`),
rather than scaling in a frame. `tests/browser/button-press.spec.ts` holds all of it.

`prefers-reduced-motion` sits above all of this: the base layer collapses every animation and
transition to a single frame under that query, so no component opts in. A transform that is a
*state* (the press scale) is the exception that proves the rule: a frame-long scale is still a
scale, so it is written under `motion-safe:` and never applied.
The one motion CSS cannot reach, SortableList's springs, played with the Web Animations API from
`src/behaviors/reorder-motion.ts`, reads the query itself and does not play.
`FieldError`'s row and text then change in one step, and its exit still completes (a timer backs up
`transitionend`).

## Accessibility

- **Semantic HTML.** Real `<button>`/`<a>`, native controls, one `<h1>` and a hierarchy under it.
- **Keyboard parity.** Everything a pointer can do, the keyboard can do; arrow keys move inside
  composite widgets. Radix and Base UI guarantee it; the tests exercise it.
- **Focus is always visible**, per *Surfaces, borders and focus*.
- **No colour-only communication.**
- **A compact control is a 24px target (WCAG 2.5.8).** `Switch` (`sm` is 28×16, `default` 36×20),
  `Checkbox` and `RadioGroupItem` (16×16) are drawn under 24px, so each is a button of at least
  24px (24 tall for `Switch`, 24×24 for the others) with the visible track, box or circle
  (`switch-track`, `checkbox-box`, `radio-group-circle`) drawn inside it. A negative margin gives
  the extra space back to the layout, so a row is exactly as tall as the drawn part and nothing
  moves. The target is the element's own box, never a pseudo-element: axe measures the element's
  bounding box, so an `::after` with a negative inset changes where a pointer lands but not what
  the audit counts, and a small target that passes only because nothing is near it fails the day a
  neighbour is added. The rule for the next compact control is the same: the interactive element
  carries a real 24px minimum and no radius of its own (a rounded hit box has dead corners), the
  visual is drawn inside from the element's state with `group-*` variants, and `className` on the
  part is for layout. The cost is that the margin the target borrows (4px each side of a
  `Checkbox`) must be free: keep compact controls at least 24px apart centre to centre and
  another target out of that margin. `tests/browser/target-size.spec.ts` measures it.
- **A Slider's target is its whole row (#297).** A thumb is 12px along the axis, but the root, a
  32px row (48px wide when vertical), takes the press: anywhere on it sets the nearest thumb and
  starts a drag. The cursor is `ew-resize` (`ns-resize` vertical) under a fine pointer, and a touch
  scrolls the page across the axis (`touch-pan-y`, `touch-pan-x`) until it has moved 4px along it.
  A touch that first moves 4px across the axis stays a pan for the whole gesture: never a drag,
  and never a tap that sets the value on release, even when the browser does not scroll.
- **A component announces its own state.** `Progress` forwards `value` and, with `announce`,
  speaks its stage; Dialog and Sheet are
  labelled by their title and described by their description through Radix's own ids.
- **Field is anatomy, not wiring.** `Field`, `FieldLabel`, `FieldDescription`, `FieldError` and
  the rest give a control its structure and layout. The relationships are the call site's, written
  explicitly:

  ```tsx
  <Field data-invalid>
    <FieldLabel htmlFor="name">Name</FieldLabel>
    <Input id="name" aria-describedby="name-hint name-error" aria-invalid />
    <FieldDescription id="name-hint">Shown on your profile.</FieldDescription>
    <FieldError id="name-error">Required</FieldError>
  </Field>
  ```

  `FieldError` renders `role="alert"`; `Field` renders `role="group"` and styles
  `data-invalid`. Nothing generates `aria-describedby` or `aria-invalid` for you. A form library
  integration that does is a higher-level pattern for a product to write, and to promote here only
  when two products share it.
- **`FieldError` is a field's error; `ErrorMessage` is an operation's.** `FieldError` is the
  validation error of one field, inside its `Field`, tied by the `aria-describedby` on the control
  that also carries `aria-invalid`. `ErrorMessage` reports a failed operation (an upload, a
  request) and is tied to no field. Under a control, use `FieldError`, whoever found the error.

**What the automated checks cannot see.** `tests/browser/a11y.spec.ts` runs axe-core's WCAG 2.2
A/AA rules over every demo in both themes and over each overlay open. It catches missing names,
broken ARIA relationships, unlabelled fields, contrast that layout and CSS determine, and small
targets. It cannot judge whether a name is meaningful, whether the focus order makes sense, what a
screen reader actually announces and when, whether motion or timing is comfortable, or anything a
demo does not render. A passing audit is a floor, not a certification. A new interactive
component still gets a keyboard pass and a screen-reader pass by a person.

## Adding a component

**From the registry**, which is the usual road
([CONTRIBUTING, *Adding or changing a component*](CONTRIBUTING.md#adding-or-changing-a-component)
has the command and its prompt). The CLI may write into `src/theme/styles.css` if the item carries
`cssVars`. Read the whole diff before anything else: the stylesheet is the token contract, and a
variable the CLI adds there is a role to be declared properly in `:root`, `.dark` and
`@theme inline` — or removed. An existing component is **never reinstalled**; the CLI's overwrite
prompt is answered no.

Then the component is adapted, whichever road it came by:

1. **Choose the foundation in the order of
   [ADR 0001, section 1](adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation)**:
   reuse, compose, native HTML, an existing primitive (Radix, Base UI, cmdk, vaul), UI SDK, custom;
   the first that fits. A primitive is wrapped, not copied: hand-rolling a floating surface from a
   `<div>` will be wrong in ways that only show up on a keyboard or a screen reader. When UI SDK
   is allowed is in the same ADR, section 2.
2. **Spell colour only through the roles.** A component never names a palette step, except
   CodeBlock's syntax highlighter (*The palette*); a closed scale produces nothing, and a literal in
   a class fails lint. A registry item that names a Tailwind palette colour is rewritten to a
   role. A design reference (a screenshot, a mockup) informs shape, layout and motion, never
   colour: each of its colours maps to the role that part already wears in this system.
3. **Put the geometry in the component**, on the radius scale and Tailwind's spacing scale.
4. **Draw from `lucide-react`**, sized by the component that contains the icon. A component
   imports lucide directly; `@robomous/ui-core/icons` is the consumer's door to the same set.
5. **Give it `data-slot`**, unique to the part, and a `className` that merges last through `cn`,
   imported from `@/lib/utils`, the one that knows the role radii (*Radius*). A part whose
   primitive renders no element (a Radix or Base UI root, portal or provider: Dialog, Select,
   DropdownMenuSub) still names its slot and is tagged `@virtual` in its JSDoc; the docs
   then list the slot as one that never reaches the page, and `tests/components/virtual-slots.test.tsx`
   renders it to prove that. Never select on it.
6. **Hold it to the rules above**: a button renders `type="button"` unless asked (*Action
   hierarchy*), a menu surface carries no exit animation (*Motion*), status is never a stroke on a
   container (*Status vocabulary*).
7. **Export it by name from [`src/index.ts`](../src/index.ts).** The surface is one file, read top
   to bottom; `export *` is not used.
8. **Test the behaviour a screen would silently lose**, in `tests/components/`: roles, focus,
   `aria-*`, the form or pointer outcome. Not the class string.
9. **Give it a page in the docs site**: `examples/catalog/src/content/components/<name>.mdx` with
   a demo per state under `examples/catalog/src/demos/<name>/`, and a row in
   `docs/components/README.md`. The API table is generated from the source; the extractor test
   fails until the page exists. Then regenerate and commit `docs/generated/`
   ([CONTRIBUTING, *The docs site*](CONTRIBUTING.md#the-docs-site)).

If a caller wants something the component does not offer, the answer is a prop or a variant *in
the component*, never a class string spread onto it from the call site.

## Per-consumer extensions

A consumer that needs its own role declares it in its own stylesheet after
`@import "@robomous/ui-core/styles.css";` — a value in `:root`, a counterpart in `.dark`, exposure
through `@theme inline` — and never shadows a name declared here. A consumer may not reach past
its own layer to restyle a component here, and a component here may not encode a product's
decision. An extension that turns out to be universal is a PR against this repository with the
justification written into this file.

## Verification

Each rule above is held by the cheapest check that can see it. The scripts that run them are in
[CONTRIBUTING, *Scripts*](CONTRIBUTING.md#scripts), and how to write a test for each suite is in
[*Tests*](CONTRIBUTING.md#tests).

| What | Where |
| --- | --- |
| No literal colour in a class, anywhere inside an arbitrary value; types | `eslint.config.js`, `tests/lint/colour-literal.test.ts`, `tsc`: `pnpm lint` |
| No state written in brackets where shadcn's layer has a variant | `eslint.config.js`, `tests/lint/state-variants.test.ts`: `pnpm lint` |
| Both themes declare every role and nothing else, and `.dark` repoints rather than repeats; the palette keeps its eighteen scales and closes the rest; the grey roles resolve through `neutral`; every ink role reaches 4.5:1 on its surfaces; no component but CodeBlock names a palette step, and its syntax colours reach 4.5:1 on the code surface; the fonts and every radius step are declared; no `:focus-visible` rule | `tests/theme/tokens.test.ts` |
| The vendored shadcn layer is identical to the installed package, committed, imported, and a dev dependency only | `tests/theme/shadcn.test.ts` |
| What a screen would lose, per component, in jsdom: roles, names, focus, `aria-*`, the outcome of a key or a click, controlled and uncontrolled state, menu and popover dismissal, Dialog/Sheet/Drawer focus, Field's explicit contract, the Sidebar and its mobile Sheet | `tests/components/*.test.tsx` (`pnpm test`) |
| Each composite checked against its WAI-ARIA APG pattern (roles, names, states, references, keys) with UI SDK's `checkPattern`; every known deviation listed with its reason or issue | `tests/components/patterns.test.tsx` |
| Nothing removed or narrowed since 0.6: every export (`public-api-0.6.json`), and every part's props, variants, defaults and `data-slot`s (`props-0.6.json`), unless the migration guide names it | `tests/docs/public-api.test.ts`, `tests/docs/props-compat.test.ts` |
| The docs pipeline: every component has a page and an API, the manifest and `docs/generated/` are current, every Markdown link and heading anchor resolves, the component count in prose is right | `tests/docs/*.test.ts`, `pnpm docs:check` |
| The packed tarball installs, its stylesheet compiles under a real Tailwind with the components' utilities, shadcn's layer and no physical palette, its entry imports and renders, `dist/` carries no `@/` import, `shadcn` is not a runtime dependency, UI SDK is an exact-pinned dependency that only `SortableList` and `ComboboxVirtualList` pull in, a Button-only bundle stays small, `./icons` re-exports lucide, the agent docs ship, the 0.6 exports are all there, and a Vite + React Router app builds and renders from it | `tests/package/consumer.test.ts` (`pnpm test:package`) |
| In a real browser: focus moves in, is trapped, returns to the trigger; menus, Select, Combobox, Popover, Tooltip and HoverCard open by keyboard and pointer and stay inside the viewport; scroll regions are reachable by keyboard; compact controls are 24px targets; DataTable and ScrollArea scroll inside themselves at a phone width; the Sidebar becomes a Sheet below 768px; reduced motion collapses animations | `tests/browser/*.spec.ts` (`pnpm test:browser`) |
| axe-core WCAG 2.2 A/AA over every demo in light and dark, and each overlay open; exceptions only per rule and element, each with its issue or its evidence of a false positive | `tests/browser/a11y.spec.ts` (`pnpm test:browser`) |
| The look of representative states (variants, sizes, disabled, invalid, checked, open overlays, phone layouts) in light and dark, against reviewed baselines taken in one pinned container | `tests/visual/components.spec.ts` (`pnpm test:visual`) |
| The harness itself | `tests/harness.test.tsx` |

`pnpm verify` is the fast gate and `pnpm verify:full` adds the browser suite and the visual
regression. CI runs all of them on every pull request, and the release workflow refuses to publish
anything that has not passed them ([CONTRIBUTING, *Continuous
integration*](CONTRIBUTING.md#continuous-integration)).
