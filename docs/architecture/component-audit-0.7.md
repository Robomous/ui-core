# Component audit for 0.7

This audit is [#39](https://github.com/Robomous/ui-core/issues/39) (CMP-05). It reviews every
public component that CMP-01..04 did not already cover, with the tooling the milestone added: the
`robomous-component-review` skill, `checkPattern`, axe and the browser suites. It records a status
for every component and links each verified finding to its issue. Nothing is fixed here; each fix
belongs to its own issue.

Audited on `main` at `6d37858`, on 2026-12-06. Switch, Checkbox, RadioGroupItem and Field were read
from the branch of PR [#82](https://github.com/Robomous/ui-core/pull/82), which rewrites them, so
the findings describe them as they will be after it merges.

## Method

- **Five audits in parallel**, one per sidebar group: actions and inputs; choice controls and
  navigation; feedback; overlays; data display and layout.
- **Each component** was walked through every dimension of the review skill: API, anatomy,
  semantics, accessibility, keyboard and pointer parity, focus, controlled and uncontrolled state,
  event semantics, tokens and state variants, composition, light and dark, tests, docs and
  regression risk.
- **Only verified findings count.** Each one is backed by a failing test that was run (vitest or
  Playwright; the source is quoted in its issue) or by repro steps that were carried out.
  Suspicions that could not be reproduced are listed under *Not confirmed*, and nothing was filed
  for them.
- **Already tracked work was excluded**, so it is not repeated:
  - open issues #62 and #84–#88;
  - open PRs #80–#83;
  - the documented exceptions in `a11y.spec.ts` and `patterns.test.tsx`.
- **The maintainer's comments on #39** (focus ring, palette hues, the lint gap, the ContextMenu
  trigger, `alertdialog`) were verified like any other finding.
- **Milestone rule.** A finding goes to the 0.7.0 milestone if it is high-severity, if it breaks a
  public type or package compatibility, or if a component contradicts its own documented promise.
  Everything else is unmilestoned backlog.

## Issues filed

### In the 0.7.0 milestone

| Issue | Finding | Severity |
| --- | --- | --- |
| [#90](https://github.com/Robomous/ui-core/issues/90) | Tabs: `orientation="vertical"` never reaches Radix; `aria-orientation` and the arrow keys stay horizontal | high |
| [#91](https://github.com/Robomous/ui-core/issues/91) | Snippet's overflowing `pre` has no keyboard access (axe *serious* at 320px); Table re-implements #61 without its refinements | high |
| [#92](https://github.com/Robomous/ui-core/issues/92) | Toast buttons have no focus ring: sonner's default is 1.03–2.83:1 | high |
| [#93](https://github.com/Robomous/ui-core/issues/93) | Focus indicators under 3:1 in light (`--ring` is neutral-400) and two ring recipes across the catalog | high |
| [#94](https://github.com/Robomous/ui-core/issues/94) | DestructiveActionModal: the gate reopens unlocked in the documented controlled flow, focus is lost while loading, role decision, no tests | medium |
| [#95](https://github.com/Robomous/ui-core/issues/95) | Snippet: the documented `onCopy(text)` does not typecheck; `useCopy` says "Copied" when the write failed | medium |
| [#96](https://github.com/Robomous/ui-core/issues/96) | `"use client"` missing in ten modules that use hooks or context; they throw under `react-server` | medium |

### Backlog

| Issue | Finding |
| --- | --- |
| [#97](https://github.com/Robomous/ui-core/issues/97) | Tall content in Dialog, top/bottom Sheet and Drawer, and long submenus, cannot scroll; Sheet title runs under the close button |
| [#98](https://github.com/Robomous/ui-core/issues/98) | Popover is an unnamed dialog (axe `aria-dialog-name`, not in the wcag tags); PopoverTitle is a `div` |
| [#99](https://github.com/Robomous/ui-core/issues/99) | ContextMenu trigger is not focusable, and focus is lost after Escape: guidance and demos |
| [#100](https://github.com/Robomous/ui-core/issues/100) | Menu, select and combobox popups carry a literal `dark` class, against DESIGN |
| [#101](https://github.com/Robomous/ui-core/issues/101) | Sidebar: button `type`, announced state, Ctrl+B in editable fields, event composition, props routing, skeleton hydration |
| [#102](https://github.com/Robomous/ui-core/issues/102) | InputGroupAddon click-to-focus misses textareas and drops a caller's `onClick`; anatomy, size names, tests |
| [#103](https://github.com/Robomous/ui-core/issues/103) | Caller props replace internal ones: ToggleGroup `style`, Toaster options, ShowMoreContent `id` |
| [#104](https://github.com/Robomous/ui-core/issues/104) | `Button asChild disabled` is not inert; SplitButton cannot submit; ButtonGroup has no default orientation |
| [#105](https://github.com/Robomous/ui-core/issues/105) | Progress: the bar and the ARIA state disagree for invalid `value` or `max` |
| [#106](https://github.com/Robomous/ui-core/issues/106) | ErrorMessage: no space after the label, forced new tab, overlap with FieldError |
| [#107](https://github.com/Robomous/ui-core/issues/107) | Slider range thumbs share one name; Select's check icon covers long labels |
| [#108](https://github.com/Robomous/ui-core/issues/108) | Breadcrumb, Pagination and Item semantics (`role="link"` on the page, dead sr-only text, `asChild` Items in a list) |
| [#109](https://github.com/Robomous/ui-core/issues/109) | Bracketed state variants, FieldTitle's shared slot, slots on roots that render no DOM |
| [#110](https://github.com/Robomous/ui-core/issues/110) | ScrollArea's viewport cannot be reached; Accordion's heading level is fixed |
| [#111](https://github.com/Robomous/ui-core/issues/111) | JSDoc gaps, the extractor missing intersection props, `size` naming, hard-coded strings, a demo that drops focus |
| [#112](https://github.com/Robomous/ui-core/issues/112) | Behaviour tests for components with none |
| [#113](https://github.com/Robomous/ui-core/issues/113) | CodeBlock's syntax colours are palette steps, not roles |
| [#114](https://github.com/Robomous/ui-core/issues/114) | The colour-literal lint rule misses colours later inside an arbitrary value |

## Every component

"None" means the audit reproduced no defect. It is not a guarantee that none exists. A component
that appears only under #111 or #112 has a documentation or test gap, not a behaviour defect.

| Component | Status | Issues |
| --- | --- | --- |
| Button | findings | #93, #104, #112 |
| ButtonGroup | findings | #104, #112 |
| SplitButton | findings | #104, #112 |
| Toggle | findings | #93, #112 |
| ToggleGroup | findings | #103 |
| Label | findings | #109, #112 |
| Input | findings | #93 |
| SearchInput | covered by [#37](https://github.com/Robomous/ui-core/issues/37) (PR #80) | #96 |
| Textarea | findings | #93, #112 |
| InputGroup | findings | #93, #102, #111, #112 |
| Field | findings | #93, #109, #112 |
| RadioGroup | none | |
| Checkbox | findings, after #82 | #93 |
| Switch | findings, after #82 | #93, #111 |
| Slider | findings | #93, #107, #111 |
| Select | findings | #93, #100, #107, #109, #111 |
| Combobox | covered by [#38](https://github.com/Robomous/ui-core/issues/38) (#84–#88) | #100 |
| Command | covered by [#38](https://github.com/Robomous/ui-core/issues/38) (#84–#88) | |
| FilterParamsBar | covered by [#36](https://github.com/Robomous/ui-core/issues/36) (PR #81) | |
| SortableList | none; reviewed in #31–#33 | |
| Tabs | findings | #90, #111 |
| Breadcrumb | findings | #93, #108 |
| Pagination | findings | #108, #111 |
| Alert | docs and tests only | #111, #112 |
| Badge | tests only | #112 |
| ErrorMessage | findings | #106, #111, #112 |
| Progress | findings | #105 |
| Spinner | docs and tests only | #111, #112 |
| LoadingDots | docs only | #111 |
| Skeleton | tests only | #112 |
| Toast | findings | #92, #103, #112 |
| Empty | none | |
| Dialog | findings | #97 |
| DestructiveActionModal | findings | #94, #96 |
| Sheet | findings | #97 |
| Drawer | findings | #97 |
| Popover | findings | #98 |
| HoverCard | tests only | #112 |
| Tooltip | tests only | #112 |
| DropdownMenu | findings | #97, #100 |
| ContextMenu | findings | #97, #99, #100 |
| Card | docs only | #111 |
| Item | findings | #96, #108, #111 |
| Table | findings | #91, #111 |
| Avatar | docs only | #111 |
| Attachment | findings | #93, #96, #111 |
| CodeBlock | covered by [#35](https://github.com/Robomous/ui-core/issues/35) (PR #83) | #95, #113, #114 |
| Snippet | findings | #91, #95, #96, #111 |
| Sidebar | findings | #93, #101, #111 |
| Separator | none | |
| ScrollArea | findings | #96, #110, #111 |
| Accordion | findings | #93, #110 |
| Collapsible | none | |
| ShowMore | findings | #96, #103, #111 |
| Kbd | none | |

## Patterns across the catalog

- **The focus indicator.**
  - The ring recipe was written two ways: `ring-3 ring-ring/50`, as DESIGN asks, and
    `ring-2 ring-ring/30`.
  - Neither reaches 3:1 in light, because the `--ring` token is neutral-400 (#93).
  - Three focusable parts have no ring of their own at all: the Toast buttons (#92),
    BreadcrumbLink, and Attachment's ring on mouse focus (#93).
  - A shared recipe would stop the drift.
- **Internal props written before `{...props}`.** A caller who passes `style`, `toastOptions`,
  `id` or `onClick` replaces the component's own value instead of merging with it. This happens
  in five places (#103, #101, #102).
- **Scroll containers outside ScrollArea.** #61's `useKeyboardScrollStop` is used by ScrollArea and
  AttachmentGroup only. Snippet has no keyboard path, and Table has a weaker copy (#91).
  SidebarContent also scrolls; not run.
- **Client boundaries.** About half the modules that use hooks carry `"use client"` and half do
  not (#96).
- **Dark popups.** Select, Combobox, DropdownMenu and ContextMenu force `.dark`; Popover follows
  the page (#100).
- **Duplicated code worth sharing.** None of this is a defect, so nothing was filed for it.
  - DropdownMenu and ContextMenu are line-for-line copies, so the missing submenu overflow (#97)
    is in both.
  - Dialog, Sheet and Drawer each define their own overlay, header, footer and close button, with
    different durations and title styles.
  - The `aria-invalid` class bundle is repeated in ten files.
  - ShowMore and SidebarProvider each hand-roll a controllable state.

## API inventory

- **Controlled state follows each primitive**:
  - `value`/`onValueChange`: Tabs, Select, RadioGroup, Slider, ToggleGroup, Accordion;
  - `checked`/`onCheckedChange`: Checkbox, Switch;
  - `pressed`/`onPressedChange`: Toggle;
  - `open`/`onOpenChange`: overlays, ShowMore, SidebarProvider.

  That is consistent with the primitives, and nothing was filed. SortableList is the only one
  whose callback also receives a details object (`{ reason }`).
- **Status names.** Alert, Badge and the rest use `destructive`. Toast says `error` (sonner's
  API), and so does Snippet's `variant`.
- **`size`.** It is a scale on most parts, a pixel number on LoadingDots, absent on Spinner, and
  differently scaled on InputGroupButton (#111).
- **`asChild`.** Button, Badge, BreadcrumbLink, Item, AttachmentTrigger and the Sidebar parts take
  it; Card, Avatar, CardTitle, ItemTitle and the Accordion header do not.
- **`className`.** It is merged last through `cn` everywhere. The exceptions:
  - AccordionContent puts it on the inner div;
  - after #82, Switch, Checkbox and RadioGroupItem put it on the 24px button.

## Not confirmed

These were suspected but not reproduced, so nothing was filed:
- the LoadingDots and Spinner live regions may not be announced when they are inserted
  (needs a screen reader);
- a pressed Toggle shows only a `bg-muted` fill, which is the same as hover;
- nested unnamed `role="group"` in InputGroup and Field;
- the unfocused Input border (neutral-200) is under 3:1;
- the Button loading demo drops focus;
- `<fieldset disabled>` does not dim FieldSet labels;
- Checkbox `indeterminate` combined with `aria-invalid` may conflict in specificity;
- opening ContextMenu from the keyboard on Windows or Linux (macOS Chromium does not synthesise
  `contextmenu`);
- a Tooltip reappears on a menu trigger after the menu closes;
- Sidebar's first mobile paint;
- SortableList silently dropping an item that lacks a string `value`.

## Limits

- Chromium only; no Firefox, WebKit or screen-reader pass.
- Contrast values were computed from rendered colours, partly by hand. Rings caught mid-transition
  were not quoted.
- The RSC finding (#96) was reproduced with a `react-server` import probe, not with a real Next.js
  build.
