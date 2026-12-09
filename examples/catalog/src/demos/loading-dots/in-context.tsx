import { Badge, LoadingDots } from "@robomous/ui-core";

const jobs = [
  { name: "Job 1", pending: true },
  { name: "Job 2", pending: false },
  { name: "Job 3", pending: false },
];

/** In a list, the dots replace a status only while it is changing. */
export default function InContext() {
  return (
    <ul className="flex w-full max-w-xs flex-col gap-2">
      {jobs.map(({ name, pending }) => (
        <li key={name} className="flex items-center justify-between gap-3">
          <span className="font-medium">{name}</span>
          {pending ? (
            <LoadingDots className="text-muted-foreground">Running</LoadingDots>
          ) : (
            <Badge variant="success">Finished</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
