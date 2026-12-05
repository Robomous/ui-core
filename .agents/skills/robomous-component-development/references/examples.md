# Two components to copy from

## Toggle: a primitive, wrapped

[`src/components/toggle.tsx`](../../../../src/components/toggle.tsx) is the smallest complete
example of steps 4–8.

- **Foundation.** `Toggle as TogglePrimitive` from `radix-ui`. Radix owns `aria-pressed`, keyboard
  activation and the controlled/uncontrolled `pressed` / `defaultPressed` / `onPressedChange` pair,
  so the file writes none of it.
- **API.** `React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>`.
  Everything Radix accepts passes through, plus `variant` and `size`, with their defaults in both
  `defaultVariants` and the destructuring. `toggleVariants` is exported, so ToggleGroup styles its
  items the same way.
- **Anatomy.** One part, `data-slot="toggle"`, with `className` merged through
  `cn(toggleVariants({ variant, size, className }))`.
- **Paint.** Roles only (`bg-muted`, `text-foreground`, `ring-ring/50`, `border-destructive`).
  `data-[state=on]:` is a bracket because shadcn's layer declares no variant for `on`, which is the
  exception [DESIGN, *State attributes*](../../../../docs/DESIGN.md#state-attributes) allows.
- **Tests.** `tests/components/components.test.tsx`, *Toggle and ToggleGroup*: pressed state by role
  and `aria-pressed`, not by class.

## SplitButton: composition only

[`src/components/split-button.tsx`](../../../../src/components/split-button.tsx) shows step 3. It
owns no behaviour at all.

- **Composition.** Button + ButtonGroup + DropdownMenu, imported as `./button.js` and the rest.
  Focus, the menu's keyboard and dismissal all come from those components, so they are already
  tested.
- **API that encodes the design rules.** `variant` is narrowed to `default | secondary | outline`,
  because a destructive action hidden in a dropdown is a sharp edge
  ([DESIGN, *Action hierarchy*](../../../../docs/DESIGN.md#action-hierarchy)). The icon-only
  trigger's name, `menuLabel`, is a **required** prop.
- **JSDoc.** The function explains when to use it, and each prop of its own says what it is for.
  That text becomes the API table and the agent reference.
- **Tests.** `tests/components/kit.test.tsx`, *SplitButton*: the primary action runs, and the menu
  opens from a trigger found by its accessible name.

## Where to look for the rest

- A controlled/uncontrolled pair implemented by hand: `src/components/search-input.tsx` (`value`,
  `defaultValue`, `onValueChange`).
- A compound component with many parts and context: `src/components/sidebar.tsx`.
- A page that follows the template closely: `examples/catalog/src/content/components/tabs.mdx`.
