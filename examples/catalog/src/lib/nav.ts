import { getCollection } from "astro:content";

import { GROUPS } from "./groups";

export interface NavLink {
  title: string;
  href: string;
  description: string;
  /** The sidebar heading the page sits under: a component's group, or a section's. */
  group?: string;
}

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export interface Nav {
  /** Every prose page in reading order, the Components index last. */
  sections: NavLink[];
  /** The prose pages under their sidebar headings: Getting started, Foundations. */
  sectionGroups: NavGroup[];
  /** Every component, in group order and alphabetically inside each group. */
  components: NavLink[];
  groups: NavGroup[];
}

const groupOf = new Map(
  Object.entries(GROUPS).flatMap(([label, ids]) => ids.map((id) => [id, label] as const)),
);

const SECTION_GROUPS = ["Getting started", "Foundations"] as const;

/** Sections in their declared order, then the Components index; components by group. */
export async function buildNav(): Promise<Nav> {
  const pages = (await getCollection("sections"))
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => ({
      title: entry.data.title,
      href: `/docs/${entry.id}`,
      description: plain(entry.data.description),
      group: entry.data.group,
    }));
  const index: NavLink = {
    title: "Components",
    href: "/components",
    description: "Every component, one page each.",
    group: "Getting started",
  };
  const sections = [...pages, index];
  const sectionGroups = SECTION_GROUPS.map((label) => ({
    label,
    links: sections.filter((link) => link.group === label),
  }));
  const entries = await getCollection("components");
  const groups = Object.keys(GROUPS).map((label) => ({ label, links: [] as NavLink[] }));
  for (const entry of entries) {
    const label = groupOf.get(entry.id);
    if (!label) throw new Error(`Component page "${entry.id}" has no group in src/lib/groups.ts.`);
    groups
      .find((group) => group.label === label)!
      .links.push({
        title: entry.data.title,
        href: `/components/${entry.id}`,
        description: plain(entry.data.description),
        group: label,
      });
  }
  for (const group of groups) group.links.sort((a, b) => a.title.localeCompare(b.title));
  return {
    sections,
    sectionGroups,
    components: groups.flatMap((group) => group.links),
    groups,
  };
}

const perRequest = new WeakMap<Request, Promise<Nav>>();

/**
 * The nav, built once per rendered page: the layout, the page header and the home all read it,
 * and they share `Astro.request`. Keyed on the request, so the dev server still rebuilds it for
 * every page it serves and never holds a stale one.
 */
export function navFor(request: Request): Promise<Nav> {
  let nav = perRequest.get(request);
  if (!nav) {
    nav = buildNav();
    perRequest.set(request, nav);
  }
  return nav;
}

/** A component group's section on the Components index: `Forms` is `/components#forms`. */
export const anchor = (label: string) => label.toLowerCase().replaceAll(/[^a-z]+/g, "-");

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Where a page sits, from the top of its tree down to the page itself: a component under
 * Components and its group, a prose page under its sidebar section, the Components index alone.
 * Only a crumb that is a place links: a component group is a section of the Components index, so
 * it links to its anchor there; a prose page's section is a sidebar heading with no page of its
 * own, so it does not.
 */
export function crumbsFor(nav: Nav, href: string): Crumb[] {
  const component = nav.components.find((link) => link.href === href);
  if (component) {
    return [
      { label: "Components", href: "/components" },
      ...(component.group
        ? [{ label: component.group, href: `/components#${anchor(component.group)}` }]
        : []),
      { label: component.title },
    ];
  }
  if (href === "/components") return [{ label: "Components" }];
  const section = nav.sections.find((link) => link.href === href);
  if (section)
    return [...(section.group ? [{ label: section.group }] : []), { label: section.title }];
  return [];
}

/** The page before and after `href` in reading order: sections, then components. */
export function neighbours(nav: Nav, href: string): { prev?: NavLink; next?: NavLink } {
  const all = [...nav.sections, ...nav.components];
  const index = all.findIndex((link) => link.href === href);
  if (index === -1) return {};
  return { prev: all[index - 1], next: all[index + 1] };
}

/** Frontmatter descriptions mark code with backticks; nav, search and meta tags want plain text. */
export function plain(text: string): string {
  return text.replaceAll("`", "");
}

/** A pathname without its trailing slash, so `/components/button/` matches its link. */
export function normalise(pathname: string): string {
  return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}
