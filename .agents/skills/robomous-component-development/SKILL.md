---
name: robomous-component-development
description: Builds or changes a component of @robomous/ui-core, from requirement to a verified, documented, exported part. Covers deciding whether a new component is needed at all, choosing its foundation (reuse, compose, native HTML, Radix/Base UI/cmdk/vaul, UI SDK, custom), anatomy and data-slot, the public API, semantic tokens, accessible interaction, behaviour tests, the docs page and demos, and the verification commands. Use whenever a task in this repository adds a component, a part, a prop or a variant, or changes how a component behaves or looks.
---

# Build a Robomous component

Work through the steps in order. Each one links to the document that owns the rule. Read the
linked section the first time you meet it; this file does not repeat it. Repository-wide rules are
in [AGENTS.md](../../../AGENTS.md).

## 1. Pin down the requirement

- Restate the contract in a few lines: what the reader does, what they see, which states exist.
- Find the GitHub issue. If there is none, or the task grows past it, say so and update or open
  one before you build. If you cannot read it, say so in your report and work from the task as
  given.
- Name the APG pattern it follows, if it is interactive: <https://www.w3.org/WAI/ARIA/apg/patterns/>.

## 2. Look for what already exists

- Read `docs/generated/llms.txt`, then the reference of every component that sounds close
  (`docs/generated/components/<slug>.md`), including its *When not to use* and *Related*.
- A prop or variant on an existing component beats a new component. A new component that
  duplicates one is a defect.

## 3. Decide whether composition is enough

Compose existing Robomous components when they cover the behaviour: SplitButton is Button,
ButtonGroup and DropdownMenu. See [references/examples.md](references/examples.md).

Keep the change to what the task asks for. A shared helper (`src/lib/`, `src/hooks/`), another
component, or another component's page and demos change only when the task cannot be done
without it. When it can, leave them as they are and name the idea as a follow-up in your report
or in an issue (AGENTS.md, *GitHub workflow*).

## 4. Choose the foundation

Take the first rung of [ADR 0001, section 1](../../../docs/adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation)
that meets the contract: native HTML, then Radix, Base UI, cmdk or vaul, which are already
installed and wrapped here. A component from the shadcn registry starts with
`yes n | pnpm dlx shadcn@latest add <name> --yes`. Never reinstall an existing one. What the CLI
writes is a draft: read the diff, check that the files it offered to overwrite are unchanged, run
`pnpm format`, and adapt it in the steps below.

## 5. UI SDK only when the ADR allows it

Only when no primitive provides the behaviour ([ADR 0001, section 2](../../../docs/adr/0001-ui-sdk-adoption.md#2-when-ui-sdk-is-used)).
Then use the `ui-sdk` skill, under the overrides in [AGENTS.md, *Agent skills*](../../../AGENTS.md#agent-skills).
Interaction logic goes in `src/behaviors/<name>.ts`, presentation in `src/components/<name>.tsx`.
Report the measurements in [ADR 0001, section 6](../../../docs/adr/0001-ui-sdk-adoption.md#6-how-adoption-is-judged).

## 6. Define the anatomy

- One file, `src/components/<name>.tsx`. One exported function per part, named
  `<Component><Part>`.
- Every part renders a `data-slot` (`<name>`, `<name>-<part>`) and merges `className` last
  through `cn`. A part with no classes of its own, like Collapsible's, passes `className` through
  untouched.
- Write the composition tree you will put on the docs page now. It keeps the parts honest.

## 7. Define the public API

- Match sibling components. Use the `variant` and `size` names that exist, and the
  controlled/uncontrolled pairs `value`/`defaultValue`/`onValueChange` and
  `open`/`defaultOpen`/`onOpenChange`.
- Variants are a `cva` object with `defaultVariants`, and the variant function is exported.
- Give every prop of your own a JSDoc comment, and the part one saying what it is for. Both feed
  the API tables and the agent docs.
- The API table lists only props the part declares in its own type, and inherited props it gives
  a default in the destructuring (`ratio = 1`). A part that spreads everything documents nothing:
  declare or default the props a reader needs to see.
- Spread the rest onto the element, typed from `React.ComponentProps<…>` or the primitive's props.
  An icon-only control requires its accessible name, as SplitButton requires `menuLabel`.

## 8. Paint with roles

Colour only through role utilities ([DESIGN, *Tokens*](../../../docs/DESIGN.md#tokens)). Write states
with shadcn's variants, never the attribute a library emits
([DESIGN, *State attributes*](../../../docs/DESIGN.md#state-attributes)). Check
[DESIGN, *Status vocabulary*](../../../docs/DESIGN.md#status-vocabulary),
[*Action hierarchy*](../../../docs/DESIGN.md#action-hierarchy) and
[*Motion*](../../../docs/DESIGN.md#motion). Both themes must work through roles alone.

## 9. Make it accessible

Native semantics first, then the primitive's. Keyboard parity with the pointer, focus that stays
visible and returns where it came from, names on every control, and state the component announces
itself ([DESIGN, *Accessibility*](../../../docs/DESIGN.md#accessibility)). A `<button>` renders
`type="button"` unless asked.

## 10. Test the behaviour

`tests/components/<name>.test.tsx`, or the file its group already uses. Query by role and name, and
assert what a screen would lose: roles, names, `aria-*`, focus, and the outcome of every key and
click the pattern defines. Cover both controlled and uncontrolled use. Never pin class strings
([CONTRIBUTING, *Tests*](../../../docs/CONTRIBUTING.md#tests)).

## 11. Document it

- For a prop or variant on an existing component, there is no new page: add a demo of the new
  value (and the guidance, if it changes when to use the component) to its page, keep the JSDoc
  on the prop, and update the component's row in `docs/components/README.md`. The rest of this
  step is for a new component.
- Export each part by name from `src/index.ts`, beside its group.
- Add the page `examples/catalog/src/content/components/<name>.mdx`, with frontmatter `title`,
  `description`, `related`, `builtOn`, `whenToUse` and `whenNotToUse`. The last two are plain
  strings of one or two sentences, and `whenNotToUse` names the component to use instead.
- Add demos in `examples/catalog/src/demos/<name>/`, one story per file: an overview, each variant
  and state, and a composition.
- Add the slug to a group in `examples/catalog/src/lib/groups.ts`, and a row in
  `docs/components/README.md` (the component table; the root README has none).
- Draw its card for the Components index: a scene of one basic example in
  `examples/catalog/src/components/cards/scenes/`, with the card kit, playing the component's
  real interaction ([CONTRIBUTING, *The docs site*](../../../docs/CONTRIBUTING.md#the-docs-site)).
- A new component changes the component count written in prose (README, DESIGN, the components
  index, the `src/index.ts` header, the docs site's introduction). `tests/docs/counts.test.ts`
  names each file that is wrong. Leave dated records (ADRs, baselines) as they are.
- If the maintainer decided it is experimental, mark it as
  [CONTRIBUTING, *Experimental components*](../../../docs/CONTRIBUTING.md#experimental-components)
  says. Never decide that yourself.
- Copy the page's structure from a sibling (Usage, Composition, Examples, Guidelines,
  Accessibility). Only `Preview`, `Callout`, `Guidelines` and `Keyboard` may appear outside code
  fences.

## 12. Verify

Run, in this order, and fix before moving on. `docs:agents` comes before `pnpm test`, because
the tests check that `docs/generated/` is current:

```
pnpm format:check && pnpm lint
pnpm build && pnpm docs:agents
pnpm test && pnpm docs:check
pnpm test:package          # when exports, dependencies or styles.css changed
pnpm test:browser          # when focus, overlays, positioning, overflow, layout or motion changed
pnpm test:visual           # when anything visible changed (Docker); update baselines deliberately
```

Commit `docs/generated/`. Then walk [references/checklist.md](references/checklist.md) before you
call the work done, and say in the PR which items do not apply and why. If you cannot open a
browser for the light and dark check, say so instead of ticking it.
