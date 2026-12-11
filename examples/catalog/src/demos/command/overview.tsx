import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandHighlight,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
  CommandShortcut,
  Kbd,
  KbdGroup,
} from "@robomous/ui-core";
import {
  BotIcon,
  FolderKanbanIcon,
  type LucideIcon,
  PauseIcon,
  PlayIcon,
  RocketIcon,
  ScanLineIcon,
  ScrollTextIcon,
  SearchIcon,
  SearchXIcon,
  ServerIcon,
  WorkflowIcon,
} from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

type Kind = "project" | "robot" | "flow" | "environment";

const KIND: Record<Kind, { label: string; icon: LucideIcon }> = {
  project: { label: "Project", icon: FolderKanbanIcon },
  robot: { label: "Robot", icon: BotIcon },
  flow: { label: "Flow", icon: WorkflowIcon },
  environment: { label: "Environment", icon: ServerIcon },
};

const RECORDS: { id: string; kind: Kind; label: string; meta: string }[] = [
  { id: "almacen-norte", kind: "project", label: "almacen-norte", meta: "12 flows · 14 robots" },
  { id: "almacen-sur", kind: "project", label: "almacen-sur", meta: "8 flows · 9 robots" },
  { id: "AMR-07", kind: "robot", label: "AMR-07", meta: "almacen-norte · Aisle 4" },
  { id: "AMR-17", kind: "robot", label: "AMR-17", meta: "almacen-norte · Aisle 9" },
  { id: "AGV-05", kind: "robot", label: "AGV-05", meta: "almacen-sur · Outbound" },
  {
    id: "pallet-recount",
    kind: "flow",
    label: "pallet-recount-v3",
    meta: "almacen-norte · v3.4.1",
  },
  { id: "dock-replenish", kind: "flow", label: "dock-replenish", meta: "almacen-sur · v1.9.0" },
  { id: "production", kind: "environment", label: "production", meta: "us-east-1 · 23 robots" },
];

const RECENT = ["AMR-07", "almacen-norte", "pallet-recount"];

const ACTIONS: { id: string; label: string; icon: LucideIcon; keys: string[]; words: string }[] = [
  { id: "deploy", label: "Deploy flow", icon: RocketIcon, keys: ["⌘", "D"], words: "release ship" },
  { id: "pause", label: "Pause robot", icon: PauseIcon, keys: ["⌘", "⇧", "P"], words: "stop halt" },
  { id: "resume", label: "Resume robot", icon: PlayIcon, keys: ["⌘", "⇧", "R"], words: "start" },
  { id: "logs", label: "Open logs", icon: ScrollTextIcon, keys: ["⌘", "L"], words: "errors trace" },
  {
    id: "inspect",
    label: "Start inspection batch",
    icon: ScanLineIcon,
    keys: ["⌘", "I"],
    words: "scan recount",
  },
];

/** Every word of the query appears somewhere in the text. */
const matches = (query: string, text: string) =>
  query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.toLowerCase().includes(word));

/** A stand-in for the records endpoint: actions filter at once, records come back after 450ms. */
function useRecordSearch(query: string) {
  const [state, setState] = useState({ query: "", results: [] as typeof RECORDS });
  useEffect(() => {
    if (!query.trim()) return;
    const timer = setTimeout(() => {
      const results = RECORDS.filter((r) => matches(query, `${r.label} ${r.meta} ${r.kind}`));
      setState({ query, results });
    }, 450);
    return () => clearTimeout(timer);
  }, [query]);
  const searching = query.trim() !== "";
  const loading = searching && state.query !== query;
  return { loading, results: searching && !loading ? state.results : [] };
}

function Record({ record, onSelect }: { record: (typeof RECORDS)[number]; onSelect: () => void }) {
  const { icon: Icon, label } = KIND[record.kind];
  return (
    <CommandItem value={record.id} onSelect={onSelect}>
      <Icon />
      <span className="font-medium">{record.label}</span>
      <span className="truncate text-muted-foreground">{record.meta}</span>
      <span className="ml-auto shrink-0 text-[0.625rem] text-muted-foreground">{label}</span>
    </CommandItem>
  );
}

function Launcher({ onRun }: { onRun: (label: string) => void }) {
  const [query, setQuery] = useState("");
  const { loading, results } = useRecordSearch(query);
  const searching = query.trim() !== "";
  const actions = searching
    ? ACTIONS.filter((a) => matches(query, `${a.label} ${a.words}`))
    : ACTIONS.slice(0, 4);
  const recents = searching ? [] : RECORDS.filter((r) => RECENT.includes(r.id));
  const empty = searching && !loading && results.length === 0 && actions.length === 0;

  return (
    <Command shouldFilter={false} loop loadingLabel="Searching records">
      <CommandInput
        placeholder="Search records or run an action…"
        aria-label="Search records or run an action"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList aria-label="Results" className="max-h-80">
        <CommandHighlight />
        {empty && (
          <CommandEmpty className="flex flex-col items-center gap-1.5 py-8">
            <SearchXIcon className="size-5 text-muted-foreground" aria-hidden="true" />
            <span className="font-medium">No results for “{query.trim()}”</span>
            <span className="text-muted-foreground">
              Try a robot id like AMR-07, a flow or a project name.
            </span>
          </CommandEmpty>
        )}
        {actions.length > 0 && (
          <CommandGroup heading={searching ? "Actions" : "Suggested actions"}>
            {actions.map((action) => (
              <CommandItem key={action.id} value={action.id} onSelect={() => onRun(action.label)}>
                <action.icon />
                {action.label}
                <CommandShortcut>
                  <KbdGroup>
                    {action.keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </KbdGroup>
                </CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {recents.length > 0 && (
          <CommandGroup heading="Recent">
            {recents.map((record) => (
              <Record key={record.id} record={record} onSelect={() => onRun(record.label)} />
            ))}
          </CommandGroup>
        )}
        {searching && actions.length > 0 && (loading || results.length > 0) && <CommandSeparator />}
        {loading && (
          <CommandLoading variant="skeleton" label="Searching records">
            Records
          </CommandLoading>
        )}
        {results.length > 0 && (
          <CommandGroup heading="Records">
            {results.map((record) => (
              <Record key={record.id} record={record} onSelect={() => onRun(record.label)} />
            ))}
          </CommandGroup>
        )}
      </CommandList>
      <CommandFooter selectLabel="Open">
        <span className="ml-auto flex items-center gap-1.5">
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
          Toggle
        </span>
      </CommandFooter>
    </Command>
  );
}

/**
 * A launcher: Cmd/Ctrl+K opens and closes it with no animation, actions come first, records arrive
 * from the search under a skeleton, and one highlight slides between rows on the arrow keys.
 */
export default function Overview() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.altKey) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="outline"
        className="w-64 justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <SearchIcon data-icon="inline-start" />
        Search or jump to…
        <KbdGroup data-icon="inline-end" className="ml-auto">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <p className="text-muted-foreground" aria-live="polite">
        {last ? `Ran “${last}”` : "Press Cmd/Ctrl+K anywhere on the page."}
      </p>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        animated={false}
        title="Command palette"
        description="Search records or run an action."
      >
        <Launcher
          onRun={(label) => {
            setOpen(false);
            setLast(label);
          }}
        />
      </CommandDialog>
    </div>
  );
}
