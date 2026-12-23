/*
 * The component groups, kept free of Astro imports so that a Node script (the
 * component manifest, scripts/build-manifest.ts) reads the same list the
 * sidebar does.
 *
 * The groups are for finding things, the same ones the design file's inventory
 * uses; they change no name and imply no hierarchy. Every component page must
 * appear here exactly once — a new page without a group fails the build rather
 * than landing somewhere arbitrary.
 */
export const GROUPS: Record<string, string[]> = {
  Actions: ["button", "button-group", "split-button", "toggle", "toggle-group"],
  Forms: [
    "label",
    "input",
    "search-input",
    "textarea",
    "input-group",
    "composer",
    "field",
    "radio-group",
    "checkbox",
    "switch",
    "slider",
    "number-stepper",
    "select",
    "combobox",
    "command",
    "filter-bar",
    "filter-params",
    "sortable-list",
  ],
  Navigation: ["tabs", "breadcrumb", "pagination"],
  Feedback: [
    "alert",
    "badge",
    "error",
    "progress",
    "spinner",
    "loading-dots",
    "skeleton",
    "toast",
    "empty",
  ],
  Overlays: [
    "dialog",
    "destructive-action-modal",
    "sheet",
    "drawer",
    "popover",
    "hover-card",
    "tooltip",
    "dropdown-menu",
    "context-menu",
  ],
  "Data display": [
    "card",
    "item",
    "table",
    "data-table",
    "avatar",
    "attachment",
    "code-block",
    "snippet",
  ],
  "Layout & shell": [
    "sidebar",
    "separator",
    "resize-handle",
    "scroll-area",
    "accordion",
    "collapsible",
    "show-more",
    "kbd",
  ],
};
