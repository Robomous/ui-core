import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  Kbd,
  KbdGroup,
  buttonVariants,
} from "@robomous/ui-core";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CornerDownLeftIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "@robomous/ui-core/icons";
import { useEffect, useState } from "react";

import { pageIcon } from "@/lib/page-icons";

type Theme = "system" | "light" | "dark";

declare global {
  interface Window {
    /** Defined by the inline script in Base.astro, before any island runs. */
    setTheme: (dark: boolean) => void;
  }
}

const THEMES: { value: Theme; label: string; Icon: typeof SunIcon }[] = [
  { value: "system", label: "System", Icon: MonitorIcon },
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
];

interface Entry {
  title: string;
  href: string;
  description: string;
  group: string;
}

/*
 * cmdk's own filter is fuzzy, and over a page's whole description a fuzzy
 * match finds almost every page for three letters; it also keeps the groups
 * in their order, so a weak hit in an early group sits above an exact one.
 * The palette ranks the pages itself instead: a title that starts with the
 * query first, then a title that holds it, then a page whose group or
 * description holds it. Anything else is out.
 */
function rank(entry: Entry, query: string): number {
  const title = entry.title.toLowerCase();
  if (title.startsWith(query)) return 3;
  if (title.includes(query)) return 2;
  return `${entry.group} ${entry.description}`.toLowerCase().includes(query) ? 1 : 0;
}

// The family: search, GitHub and the theme are ghost buttons of one height, muted at rest.
const control = "text-muted-foreground";

/**
 * Search over the page index (`/search.json`, built from the content
 * collections): a Command palette opened from the header or with Cmd/Ctrl+K.
 * The palette is a wide sheet of results under a borderless field: each page
 * shows its icon, its title and a line of what it covers, the selected row
 * says Enter opens it, and the footer names the keys.
 */
function Search() {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Each opening starts from an empty field.
  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    if (!open || entries !== null) return;
    fetch("/search.json")
      .then((response) => response.json() as Promise<Entry[]>)
      .then(setEntries)
      .catch(() => setEntries([]));
  }, [open, entries]);

  const groups = new Map<string, Entry[]>();
  for (const entry of entries ?? []) {
    groups.set(entry.group, [...(groups.get(entry.group) ?? []), entry]);
  }
  const search = query.trim().toLowerCase();
  const results = search
    ? (entries ?? [])
        .map((entry) => ({ entry, score: rank(entry, search) }))
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ entry }) => entry)
    : null;

  // A result names its group in front of the description, since the list no
  // longer sits under the group's heading.
  const item = (entry: Entry, withGroup: boolean) => {
    const Icon = pageIcon(entry.href);
    return (
      <CommandItem
        key={entry.href}
        value={entry.href}
        onSelect={() => {
          setOpen(false);
          window.location.assign(entry.href);
        }}
        className="gap-3 rounded-control px-2.5 py-2"
      >
        <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} />
        <span className="flex min-w-0 flex-col">
          <span className="text-sm text-foreground">{entry.title}</span>
          <span className="truncate text-muted-foreground">
            {withGroup && <span className="text-foreground/70">{entry.group} · </span>}
            {entry.description}
          </span>
        </span>
        <CommandShortcut className="opacity-0 group-data-selected/command-item:opacity-100">
          <CornerDownLeftIcon className="size-3.5" />
        </CommandShortcut>
      </CommandItem>
    );
  };

  return (
    <>
      {/* Icon-only below md, where the bar is narrow; the label and the shortcut join it above.
          The name comes from text, not aria-label, so it is the same at every width and holds the
          visible label (axe: label-content-name-mismatch); the shortcut is announced by
          aria-keyshortcuts rather than read out key by key. */}
      <Button
        variant="ghost"
        size="lg"
        className={`${control} w-8 px-0 md:w-auto md:gap-2 md:px-2.5`}
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon aria-hidden="true" />
        <span className="sr-only">Search docs</span>
        <span aria-hidden="true" className="hidden font-normal md:inline">
          Search docs
        </span>
        <KbdGroup aria-hidden="true" className="hidden md:inline-flex">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search documentation"
        description="Type to filter the pages; Enter opens the selected one."
        className="top-[16vh] gap-0 sm:max-w-xl"
      >
        {/* The field is the palette's top edge rather than a box inside it:
            taller, unbordered, with a hairline under it. */}
        <Command
          shouldFilter={false}
          className="rounded-none p-0 [&_[data-slot=command-input-wrapper]]:border-b [&_[data-slot=command-input-wrapper]]:p-0 [&_[data-slot=input-group]]:h-12! [&_[data-slot=input-group]]:rounded-none! [&_[data-slot=input-group]]:border-0! [&_[data-slot=input-group]]:bg-transparent! [&_[data-slot=input-group]]:px-2 [&_[data-slot=input-group]]:ring-0! [&_[data-slot=input-group-addon]_svg]:size-4! [&_[data-slot=input-group-addon]_svg]:opacity-60"
        >
          <CommandInput
            placeholder="Search pages and components…"
            className="text-sm"
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-[min(26rem,60vh)] scroll-py-2 p-2">
            <CommandEmpty className="py-10 text-sm text-muted-foreground">
              {entries === null ? "Loading…" : `No page matches “${query.trim()}”.`}
            </CommandEmpty>
            {results
              ? results.length > 0 && (
                  <CommandGroup heading="Results" className="p-0 pb-2">
                    {results.map((entry) => item(entry, true))}
                  </CommandGroup>
                )
              : [...groups].map(([group, items]) => (
                  <CommandGroup key={group} heading={group} className="p-0 pb-2">
                    {items.map((entry) => item(entry, false))}
                  </CommandGroup>
                ))}
          </CommandList>
        </Command>
        <div className="flex h-10 items-center gap-4 border-t px-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>
                <ArrowUpIcon />
              </Kbd>
              <Kbd>
                <ArrowDownIcon />
              </Kbd>
            </KbdGroup>
            Navigate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>
              <CornerDownLeftIcon />
            </Kbd>
            Open
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>Esc</Kbd>
            Close
          </span>
        </div>
      </CommandDialog>
    </>
  );
}

/**
 * One button, one menu: System, Light, Dark. The trigger shows the appearance in force (the sun
 * in light, the moon in dark), drawn from the `dark` class by CSS, so the server's markup is
 * already right before the island hydrates; the menu holds the choice, "system" included. The
 * `dark` class on <html> stays the theme's one source; the stored choice is what the inline
 * script in Base.astro replays before the next paint, and "system" is the absence of a stored
 * choice.
 */
function ThemeMenu() {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "light" || stored === "dark") setTheme(stored);
    } catch {
      // Storage may be unavailable; "system" is then the only position.
    }
  }, []);

  function choose(next: Theme) {
    const dark =
      next === "dark" || (next === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    window.setTheme(dark);
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      // The class still applied for this page.
    }
    setTheme(next);
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" className={control} aria-label="Theme">
          <SunIcon className="dark:hidden" />
          <MoonIcon className="hidden dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(value) => choose(value as Theme)}>
          {THEMES.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The header's controls, one island so there is one ⌘K listener and one palette: search, the
 * repository and the theme, one family of ghost buttons 32px tall.
 */
export default function HeaderControls({ repo }: { repo: string }) {
  return (
    <div className="flex items-center gap-1">
      <Search />
      <a
        href={repo}
        className={buttonVariants({ variant: "ghost", size: "icon-lg", className: control })}
        aria-label="GitHub repository"
        target="_blank"
        rel="noreferrer"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className="size-4">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.13v3.16c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      </a>
      <ThemeMenu />
    </div>
  );
}
