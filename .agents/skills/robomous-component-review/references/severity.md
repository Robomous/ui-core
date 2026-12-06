# Severity

Rank each finding by what it costs a person using the component, then by how many callers it
reaches. When in doubt between two levels, choose the lower one and say why.

## critical

Someone cannot complete a task, loses data, or is harmed. It also covers a published API that
breaks for existing callers without a migration note.

- A control that cannot be reached or operated by keyboard at all.
- A destructive action that runs without the confirmation the component promises.
- Focus trapped with no way out, or a dialog that cannot be dismissed.
- A removed or renamed export, or a narrowed prop type, shipped without `docs/MIGRATION-*.md`.

## high

The component works, but a documented contract is broken for a whole class of use: a WAI-ARIA
pattern, a DESIGN.md rule, controlled state, or integration with the environment it ships into.

- Behaviour that a router-managed app cannot observe and cannot replace: state kept in
  `window.history` that the router never hears about, with no controlled pair to drive it from the
  router's own state. `FilterParamsBar` has one (`values`, `onValuesChange`, with
  `readFilterParams` and `writeFilterParams`), which is why `useFilterParams`, the no-router path,
  is not a finding.
- A controlled prop the component ignores, or a callback that fires twice per change.
- An icon-only button with no accessible name.
- `aria-controls` or `aria-labelledby` pointing at an id that does not exist.
- A literal colour, or a state written in the attribute a library emits instead of shadcn's
  variant (DESIGN, *State attributes*).

## medium

Something is wrong or fragile in a narrower case, or costs every consumer a little.

- Two instances that fight over one global listener, with no rule for which owns it (what
  `SearchInput`'s `shortcut` was before it got one).
- A list keyed by a value that may repeat, such as a label.
- Hand-rolled interaction logic beside a component that already does it, with no reason written
  down.
- A heavy dependency in a light import. `toast` keeps sonner in an esbuild Button-only bundle
  (baseline debt 1).
- A missing test for a behaviour a screen would lose.

## low

Correct but untidy: redundancy, naming, documentation, or a nicer way that changes no behaviour.

- A role a native element already has (`<nav role="navigation">` in Pagination).
- A prop without JSDoc, so the API table shows "—".
- A demo missing for one documented state.
- An effect that could be an event handler, with no visible bug.

## Not a finding

- A matter of taste with no rule behind it.
- A rule from the `ui-sdk` skill that AGENTS.md, *Agent skills*, overrides here.
- Something already tracked in an issue. Link the issue instead of re-reporting it, unless the
  change under review makes it worse.
