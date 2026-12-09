import { Separator } from "@robomous/ui-core";

const items = ["Item 1", "Item 2", "Item 3"];

/** One Separator between each pair of stacked rows, none after the last. */
export default function Horizontal() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map((item, index) => (
        <div key={item} className="flex flex-col gap-3">
          {index > 0 && <Separator />}
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}
