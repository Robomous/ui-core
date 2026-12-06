---
name: robomous-component-review
description: Reviews a component of @robomous/ui-core, or a change to one, independently of whoever wrote it, and reports verified findings ordered by severity with file:line references. Covers public API consistency, anatomy and data-slot, native semantics, accessibility, keyboard and pointer parity, focus, controlled and uncontrolled state, event semantics, dependency choice against ADR 0001, composition, tokens and state variants, responsive behaviour, light and dark themes, complexity and effects, performance, tests, documentation and regression risk. Use when asked to review, audit or check a component, a component PR, or the catalog.
---

# Review a Robomous component

You are the second pair of eyes. Assume nothing the author says is true until the code, a test or
the rendered output shows it. The rules you review against live in [AGENTS.md](../../../AGENTS.md),
[DESIGN.md](../../../docs/DESIGN.md) and [ADR 0001](../../../docs/adr/0001-ui-sdk-adoption.md);
cite them, don't restate them.

## 1. Gather the evidence

- The component file in `src/components/`, every component it imports, and its export in
  `src/index.ts`.
- Its tests (`grep -rl "<PartName>" tests/`) and its reference in
  `docs/generated/components/<slug>.md`, which lists the parts, props, `data-slot`s, state props
  and foundation as extracted from the source.
- Its page and demos in `examples/catalog/src/content/components/<slug>.mdx` and
  `examples/catalog/src/demos/<slug>/`.
- For a change: the diff, plus the 0.6 snapshots `docs/architecture/public-api-0.6.json` (exports)
  and `docs/architecture/props-0.6.json` (props, variants, `data-slot`s), and
  `node scripts/props-compat.ts --against v0.6.0` for the diff of the working tree.
- Two sibling components with the same role (two overlays, two form controls), to judge
  consistency.

## 2. Review every dimension

Go through each one and write down what you checked, even when it is fine.

| Dimension | What to look for |
| --- | --- |
| Public API | Names, `variant`/`size` values and controlled pairs that match the siblings; props JSDoc'd; no dependency type in an exported prop; no breaking change without a migration note |
| Anatomy | One function per part, `data-slot` on each, `className` merged last through `cn` (or passed through on an unstyled part) |
| Native semantics | The right element (`button`, `a`, `nav`, `table`, `input`) before any `role`; no role a native element already carries; no ARIA reproducing what the primitive does |
| Accessibility | A name on every control, especially icon-only ones; states in attributes (`aria-pressed`, `aria-expanded`, `aria-selected`, `aria-invalid`); relationships (`aria-controls`, `aria-labelledby`) that point at elements that exist; the APG pattern followed |
| Keyboard and pointer parity | Everything a pointer does, the keyboard does; every key the pattern defines; one tab stop per composite |
| Focus | Visible ring; moves predictably; returns to the trigger when a surface closes; never lost to `body` |
| Controlled and uncontrolled | `value` wins when given; `default*` only seeds; the callback fires once per change, with the new value, in both modes; no state duplicated between prop and state |
| Event semantics | The caller's handlers are called, and `preventDefault` from them is respected; native events are not swallowed; keys handled only when they mean something here |
| Dependency choice | The foundation is the first fitting rung of [ADR 0001, section 1](../../../docs/adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation) (read it); no hand-rolled behaviour that a primitive or Robomous component already provides |
| Composition | Reuses Robomous components instead of re-styling raw primitives; the composition is shown on the page |
| Tokens and states | Roles only; states through shadcn's variants, brackets only where DESIGN allows; status never a stroke on a container; action hierarchy respected |
| Responsive, light and dark | Layout at narrow widths; overflow handled; both themes through roles alone |
| Complexity and effects | Effects only for external subscriptions (DOM listeners, observers); no derived state synced through an effect; no global listener without an owner; no needless memoisation |
| Performance | Heavy dependencies pulled into a light import; work repeated per render; listeners that never detach |
| Tests | A test for each behaviour a screen would lose, by role and name; controlled and uncontrolled both covered; no class strings pinned |
| Documentation | JSDoc on the part and its props; page with Usage, Composition, Examples, Guidelines, Accessibility; demos for each state; frontmatter complete |
| Regression risk | Behaviour the change alters for existing callers; snapshot or migration needed |

## 3. Verify each finding before you report it

A finding is only reported once you have done at least one of these:

- read the exact lines again and traced the value through to where it matters;
- written or run a test that shows the defect (`pnpm test -- <file>`, or a scratch test you
  delete afterwards);
- found the rule it breaks in DESIGN.md, ADR 0001 or the WAI-ARIA APG, and quoted it.

Drop anything you cannot verify, or list it separately as an open question. A wrong finding costs
more than a missed one.

## 4. Report

Order findings by severity, using [references/severity.md](references/severity.md). For each:

```
[severity] path/to/file.tsx:LINE — one-sentence defect
  Scenario: concrete input or interaction → wrong outcome
  Evidence: the check you did (lines traced, test, rule quoted)
  Fix: the smallest change that resolves it
```

Then:

- **Checked, no findings:** the dimensions that passed, in one line each.
- **Open questions:** what you could not verify, and what would settle it.

"No findings" is a valid review. Do not pad a report, and do not edit the code under review unless
you are asked to.
