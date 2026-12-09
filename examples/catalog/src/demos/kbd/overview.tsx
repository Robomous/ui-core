import { Kbd, KbdGroup } from "@robomous/ui-core";

/** A `Kbd` for one key, and a `KbdGroup` for a chord. */
export default function Overview() {
  return (
    <div className="flex items-center gap-4">
      <Kbd>Esc</Kbd>
      <KbdGroup>
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </div>
  );
}
