# Checklist

Walk it before opening the PR. An item that does not apply gets a reason in the PR description, not
silence. The rules behind each line live in the linked sections; this list only points at them.

## Foundation and API

- [ ] No existing component or variant already covered the need (step 2 of the skill).
- [ ] The foundation is the first rung of
      [ADR 0001, section 1](../../../../docs/adr/0001-ui-sdk-adoption.md#1-the-order-in-which-a-component-chooses-its-foundation)
      that fits. If UI SDK was used, the PR reports the measurements of section 6.
- [ ] Prop names, variant names and controlled/uncontrolled pairs match the sibling components.
- [ ] Every prop of the component's own, and every part, has a JSDoc comment.
- [ ] No UI SDK or other dependency type appears in an exported prop type.

## The adaptation checklist in DESIGN.md

[DESIGN, *Adding a component*](../../../../docs/DESIGN.md#adding-a-component), items 1–9:

- [ ] Behaviour from a primitive, wrapped; no floating surface hand-rolled from a `<div>`.
- [ ] Colour only through roles. `pnpm lint` passes the colour-literal rule.
- [ ] Geometry in the component, on the radius and spacing scales.
- [ ] Icons from `lucide-react`, sized by the component.
- [ ] `data-slot` on every part; `className` merged last through `cn`.
- [ ] `type="button"`, no exit animation on a menu surface, status never a stroke on a container.
- [ ] Exported by name from `src/index.ts`.
- [ ] Behaviour test in `tests/components/`.
- [ ] Docs page with demos, a row in `docs/components/README.md`, and a group in
      `examples/catalog/src/lib/groups.ts`.

## Accessibility

- [ ] Every control has an accessible name. Icon-only controls require one in the API.
- [ ] Every key the APG pattern defines is implemented and tested.
- [ ] Focus is visible, moves predictably, and returns to the trigger when a surface closes.
- [ ] Disabled and invalid states are conveyed by attributes (`disabled`, `aria-invalid`), not
      colour alone.
- [ ] Animated surfaces respect `prefers-reduced-motion`
      ([DESIGN, *Motion*](../../../../docs/DESIGN.md#motion)).

## Definition of done

- [ ] Controlled and uncontrolled use are both tested, where both exist.
- [ ] Light and dark themes checked in the docs site (`pnpm docs:dev`), or the PR says this could
      not be checked without a browser.
- [ ] `docs/generated/` regenerated with `pnpm docs:agents` and committed.
- [ ] `pnpm verify` passes, or each stage listed in step 12 of the skill does, in that order.
- [ ] The component count written in prose is updated (step 11).
- [ ] No unapproved breaking change. A removal or rename comes with `docs/MIGRATION-<version>.md`.
- [ ] The issue is linked, and its acceptance criteria are checked off in the PR.
