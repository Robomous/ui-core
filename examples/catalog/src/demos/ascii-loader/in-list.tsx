import { AsciiLoader, Badge } from "@robomous/ui-core";

const jobs = [
  { name: "Nightly export", running: true },
  { name: "Map rebuild", running: false },
  { name: "Firmware check", running: false },
];

/** In a list, the loader stands in for a status only while it is changing, then a Badge settles it. */
export default function InList() {
  return (
    <ul className="flex w-full max-w-xs flex-col gap-2">
      {jobs.map(({ name, running }) => (
        <li key={name} className="flex items-center justify-between gap-3">
          <span className="font-medium">{name}</span>
          {running ? (
            <AsciiLoader variant="dots" className="text-xs text-muted-foreground">
              Running
            </AsciiLoader>
          ) : (
            <Badge variant="success">Finished</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}
