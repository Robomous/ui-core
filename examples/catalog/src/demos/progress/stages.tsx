import { Progress } from "@robomous/ui-core";

const items = [
  { name: "Step 1", value: 100 },
  { name: "Step 2", value: 64 },
  { name: "Step 3", value: 8 },
];

/** Several bars stacked report independently, each with its own value and label. */
export default function Stages() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map(({ name, value }) => (
        <div key={name} className="grid grid-cols-[4rem_1fr_2.5rem] items-center gap-3">
          <span>{name}</span>
          <Progress value={value} aria-label={name} />
          <span className="text-right text-muted-foreground tabular-nums">{value}%</span>
        </div>
      ))}
    </div>
  );
}
