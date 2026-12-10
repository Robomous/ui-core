import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxVirtualList,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

type Frame = { value: string; label: string };

const FRAMES: Frame[] = Array.from({ length: 10_000 }, (_, i) => ({
  value: `frame-${i + 1}`,
  label: `Frame ${i + 1}`,
}));

/**
 * 10,000 frames, every one reachable by scrolling or with the arrow keys, and only the rows in view
 * in the DOM. `virtualized` on the root, `ComboboxVirtualList` in place of `ComboboxList`.
 */
export default function Virtualized() {
  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="combobox-frame">Frame</FieldLabel>
      <Combobox items={FRAMES} virtualized>
        <ComboboxInput id="combobox-frame" placeholder="Search 10,000 frames" />
        <ComboboxContent>
          <ComboboxEmpty>No matching frame</ComboboxEmpty>
          <ComboboxVirtualList>
            {(frame: Frame) => (
              <ComboboxItem key={frame.value} value={frame}>
                {frame.label}
              </ComboboxItem>
            )}
          </ComboboxVirtualList>
        </ComboboxContent>
      </Combobox>
    </Field>
  );
}
