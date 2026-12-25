import { ExternalLinkIcon } from "@robomous/ui-core/icons";

export interface BuiltOnEntry {
  name: string;
  docsUrl: string;
  apiUrl?: string;
}

/** Where the component's behaviour comes from, with the upstream docs one click away. */
export default function BuiltOn({ builtOn }: { builtOn: BuiltOnEntry[] }) {
  const primary = builtOn[0];
  if (!primary) return null;
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      Built on
      {builtOn.map((entry, index) => (
        <span key={entry.name}>
          {index > 0 ? (index === builtOn.length - 1 ? " and " : ", ") : null}
          <a
            href={entry.docsUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-mark font-medium text-foreground outline-none focus-visible:focus-ring-soft"
          >
            {entry.name}
          </a>
        </span>
      ))}
      <span aria-hidden="true">·</span>
      {/* One way out of the page: the upstream API, or its docs where there is no
          separate API page (cmdk, a native element). */}
      <a
        href={primary.apiUrl ?? primary.docsUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-mark transition-colors duration-150 outline-none hover:text-foreground focus-visible:focus-ring-soft"
      >
        API reference
        <ExternalLinkIcon className="size-3.5" />
      </a>
    </p>
  );
}
