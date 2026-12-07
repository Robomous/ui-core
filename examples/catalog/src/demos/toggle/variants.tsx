import { Toggle } from "@robomous/ui-core";

/** `aria-pressed` carries the state; `outline` adds a border so a lone toggle still reads as a control. */
export default function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle>Default</Toggle>
      <Toggle defaultPressed>Default, pressed</Toggle>
      <Toggle variant="outline">Outline</Toggle>
      <Toggle variant="outline" defaultPressed>
        Outline, pressed
      </Toggle>
    </div>
  );
}
