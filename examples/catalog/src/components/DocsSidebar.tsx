import { useEffect, useState, type ReactNode } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@robomous/ui-core";
import { ChevronDownIcon } from "@robomous/ui-core/icons";

import type { Nav, NavGroup, NavLink } from "@/lib/nav";

/*
 * The docs' left navigation ("Marca"). One rail: each section is a fold headed by its name, 13px
 * semibold in the ink; each group inside Components is a fold too, headed by its label, 12px
 * medium in the muted ink. A page is a 14px row in the muted ink, on a 1px line that runs down its
 * list. The current page takes `--docs-current` (global.css), its label and its row's stretch of
 * the line alike, at its siblings' weight. A shut fold that holds the current page shows a 4px dot
 * in that colour after its name: the one sign of where the reader is while the row is hidden.
 *
 * The folds are kept per tab (sessionStorage, `FOLDS`); Docs.astro applies them to the server's
 * markup before the first paint, so the island hydrates onto exactly what it renders. The marks
 * and the folds' motion are drawn in styles/sheet.css, under `.docs-rail`. The same rail renders
 * in the mobile drawer (MobileNav.tsx), with its ids prefixed so the two copies never share one.
 */

interface Section {
  label: string;
  /** Pages straight under the section. */
  links?: NavLink[];
  /** Or folding groups, for the components, which are many. */
  groups?: NavGroup[];
}

function sectionsOf(nav: Nav): Section[] {
  return [
    ...nav.sectionGroups.map((group) => ({ label: group.label, links: group.links })),
    { label: "Components", groups: nav.groups },
  ];
}

const holds = (links: NavLink[], current: string) => links.some((link) => link.href === current);
const linksOf = (section: Section) => [
  ...(section.links ?? []),
  ...(section.groups ?? []).flatMap((group) => group.links),
];

const slug = (label: string) => label.toLowerCase().replace(/\W+/g, "-");

/* ── Folds ────────────────────────────────────────────────────────────────────────────────────
 * A fold's key is `s:` and a section's slug, or `g:` and a group's. Only a fold the reader has
 * toggled is stored; every other one keeps its default: open if it holds the current page, shut
 * if not. Docs.astro's inline script reads the same key (keep the two in step). */

export const FOLDS = "docs-sidebar:folds";
const FOLD_EVENT = "docs-sidebar:fold";

type Folds = Record<string, boolean>;

function readFolds(): Folds {
  if (typeof window === "undefined") return {};
  try {
    const folds: unknown = JSON.parse(sessionStorage.getItem(FOLDS) ?? "{}");
    return folds && typeof folds === "object" ? (folds as Folds) : {};
  } catch {
    return {};
  }
}

/**
 * Numbers the rows about to show, in reading order, so sheet.css staggers them: the region's own
 * rows and those of the open folds inside it, not those of a shut one.
 */
function stagger(content: HTMLElement | null) {
  if (!content) return;
  const body = "[data-slot=collapsible-content-body]";
  const own = content.querySelector(body);
  let i = 0;
  for (const row of content.querySelectorAll<HTMLElement>("[data-rail-row]")) {
    // The nearest shut region over the row: its own (about to open) or a shut fold inside it.
    if (row.parentElement?.closest(`${body}[data-state=closed]`) !== own) continue;
    row.style.setProperty("--rail-step", String(Math.min(i, 3)));
    i += 1;
  }
}

export interface DocsSidebarProps {
  nav: Nav;
  /** The current page's path, normalised (no trailing slash). */
  current: string;
  /** Prefixes every id, so the drawer's copy of the rail never repeats the sidebar's. */
  ids?: string;
}

export default function DocsSidebar({ nav, current, ids = "" }: DocsSidebarProps) {
  const [folds, setFolds] = useState<Folds>(readFolds);
  // The other copy of the rail (the drawer's, or the sidebar's) follows a toggle made in this one.
  useEffect(() => {
    const sync = () => setFolds(readFolds());
    window.addEventListener(FOLD_EVENT, sync);
    return () => window.removeEventListener(FOLD_EVENT, sync);
  }, []);

  const p = `${ids}rail-`;
  const regionId = (key: string) => `${p}${key.replace(":", "-")}`;
  const fold = (key: string, holdsCurrent: boolean) => ({
    open: folds[key] ?? holdsCurrent,
    onOpenChange: (open: boolean) => {
      if (open) stagger(document.getElementById(regionId(key)));
      const next = { ...readFolds(), [key]: open };
      try {
        sessionStorage.setItem(FOLDS, JSON.stringify(next));
      } catch {
        // Storage refused (a private window): the fold still works, for this page only.
      }
      setFolds(next);
      window.dispatchEvent(new Event(FOLD_EVENT));
    },
  });

  return (
    <nav aria-label="Documentation" className="docs-rail flex flex-col px-3 pt-4 pb-10 text-sm">
      <span id={`${p}here`} hidden>
        Holds the current page
      </span>
      {sectionsOf(nav).map((section) => {
        const key = `s:${slug(section.label)}`;
        const here = holds(linksOf(section), current);
        return (
          <Fold
            key={key}
            id={regionId(key)}
            fold={key}
            here={here}
            describedBy={here ? `${p}here` : undefined}
            {...fold(key, here)}
            trigger="h-8 pr-2.5 pl-3 text-[13px]/5 font-semibold text-foreground"
            chevron="size-3.5"
            label={section.label}
          >
            <div className="pb-3">
              {section.links && (
                <Pages links={section.links} current={current} label={section.label} />
              )}
              {section.groups?.map((group) => {
                const gkey = `g:${slug(group.label)}`;
                const ghere = holds(group.links, current);
                const gid = regionId(gkey);
                return (
                  <Fold
                    key={gkey}
                    id={gid}
                    fold={gkey}
                    here={ghere}
                    describedBy={ghere ? `${p}here` : undefined}
                    {...fold(gkey, ghere)}
                    row
                    trigger="h-7 pr-[11px] pl-3 text-xs font-medium text-muted-foreground"
                    chevron="size-3"
                    label={group.label}
                  >
                    <div className="pb-3">
                      <Pages links={group.links} current={current} labelledBy={`${gid}-label`} />
                    </div>
                  </Fold>
                );
              })}
            </div>
          </Fold>
        );
      })}
    </nav>
  );
}

/**
 * A fold: the package Collapsible, its trigger a button with `aria-expanded` and `aria-controls`
 * (the region stays mounted while shut, so the reference always resolves). A group's trigger is a
 * row of its section's entrance.
 */
function Fold({
  id,
  fold,
  here,
  describedBy,
  open,
  onOpenChange,
  row,
  trigger,
  chevron,
  label,
  children,
}: {
  id: string;
  fold: string;
  here: boolean;
  describedBy?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  row?: boolean;
  trigger: string;
  chevron: string;
  label: string;
  children: ReactNode;
}) {
  const button = (
    <CollapsibleTrigger
      id={`${id}-label`}
      aria-controls={id}
      aria-describedby={describedBy}
      data-fold-of={fold}
      className={`group/fold flex w-full items-center gap-2 rounded-control outline-none focus-visible:focus-ring focus-visible:ring-inset ${trigger}`}
    >
      <span className="min-w-0 truncate text-left">{label}</span>
      {here && <span data-rail-here="" aria-hidden="true" />}
      <ChevronDownIcon
        aria-hidden="true"
        data-rail-chevron=""
        className={`ml-auto shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-open/fold:rotate-180 ${chevron}`}
      />
    </CollapsibleTrigger>
  );
  return (
    <Collapsible open={open} onOpenChange={onOpenChange} data-fold={fold}>
      {row ? <div data-rail-row="">{button}</div> : button}
      <CollapsibleContent id={id} data-fold-of={fold}>
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Pages({
  links,
  current,
  label,
  labelledBy,
}: {
  links: NavLink[];
  current: string;
  label?: string;
  labelledBy?: string;
}) {
  return (
    <ul aria-label={label} aria-labelledby={labelledBy} className="docs-rail-line relative ml-3">
      {links.map((link) => (
        <li key={link.href} data-rail-row="">
          <a
            href={link.href}
            aria-current={link.href === current ? "page" : undefined}
            className="relative ml-1.5 flex h-[30px] items-center rounded-control pr-3 pl-2 text-muted-foreground outline-none focus-visible:focus-ring focus-visible:ring-inset"
          >
            <span className="min-w-0 truncate">{link.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
