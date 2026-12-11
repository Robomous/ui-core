import { Progress } from "@robomous/ui-core";

const items = [
  { name: "Robot 01", value: 100 },
  { name: "Robot 02", value: 64 },
  { name: "Robot 03", value: 8 },
];

/** Several bars stacked report independently; in a list, the ring keeps each row to one line. */
export default function Several() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {items.map(({ name, value }) => (
        <Progress key={name} type="circle" label={name} value={value} />
      ))}
    </div>
  );
}
