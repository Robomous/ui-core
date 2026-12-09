import { ErrorMessage } from "@robomous/ui-core";

const rows = [
  { name: "Option 1", error: null },
  { name: "Option 2", error: "Couldn't update this item. Try again." },
  { name: "Option 3", error: null },
] as const;

/** Next to the row that failed, the small size keeps the message in step with the line around it. */
export default function InARow() {
  return (
    <ul className="flex w-full max-w-sm flex-col gap-3">
      {rows.map(({ name, error }) => (
        <li key={name} className="flex flex-col gap-1">
          <span className="font-medium">{name}</span>
          {error ? <ErrorMessage size="sm">{error}</ErrorMessage> : null}
        </li>
      ))}
    </ul>
  );
}
