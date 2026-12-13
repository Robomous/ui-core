# Sidebar

> The application shell's navigable panel. `side`, `variant` and `collapsible` shape it, `⌘/Ctrl+B` toggles it, and it becomes a Sheet below 768px.

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@robomous/ui-core";
```

- **Category:** Layout & shell
- **Built on:** Radix Slot, Radix Dialog
- **Source:** `src/components/sidebar.tsx`
- **Package:** `@robomous/ui-core@0.6.0`

## When to use

An app has several destinations the reader moves between all day, and they need a panel that stays beside the page and becomes a Sheet on narrow screens.

## When not to use

For sections inside one page, use Tabs. For showing where the current page sits, use Breadcrumb.

## Anatomy

| Part | `data-slot` | Description |
| --- | --- | --- |
| `Sidebar` | `sidebar`, `sidebar-gap`, `sidebar-container`, `sidebar-inner` | The navigable panel. On every breakpoint `className`, `dir`, `style` and the rest of the props land on the panel surface: the fixed container on a desktop, the `Sheet` content on a phone and the single box of `collapsible="none"`. The generated `id` that the trigger's `aria-controls` names sits on the panel's root (the wrapper around the container on a desktop), so an `id` of yours goes to the container there; on a phone and with `collapsible="none"` it replaces the generated one. |
| `SidebarContent` | `sidebar-content` | — |
| `SidebarFooter` | `sidebar-footer` | — |
| `SidebarGroup` | `sidebar-group` | — |
| `SidebarGroupAction` | `sidebar-group-action` | — |
| `SidebarGroupContent` | `sidebar-group-content` | — |
| `SidebarGroupLabel` | `sidebar-group-label` | — |
| `SidebarHeader` | `sidebar-header` | — |
| `SidebarInput` | `sidebar-input` | — |
| `SidebarInset` | `sidebar-inset` | — |
| `SidebarMenu` | `sidebar-menu` | — |
| `SidebarMenuAction` | `sidebar-menu-action` | — |
| `SidebarMenuBadge` | `sidebar-menu-badge` | — |
| `SidebarMenuButton` | `sidebar-menu-button` | — |
| `SidebarMenuItem` | `sidebar-menu-item` | — |
| `SidebarMenuSkeleton` | `sidebar-menu-skeleton` | — |
| `SidebarMenuSub` | `sidebar-menu-sub` | — |
| `SidebarMenuSubButton` | `sidebar-menu-sub-button` | — |
| `SidebarMenuSubItem` | `sidebar-menu-sub-item` | — |
| `SidebarProvider` | `sidebar-wrapper` | — |
| `SidebarRail` | `sidebar-rail` | Toggles the sidebar after your `onClick`, unless that calls `preventDefault`. |
| `SidebarSeparator` | `sidebar-separator` | — |
| `SidebarTrigger` | `sidebar-trigger` | Toggles the sidebar after your `onClick`, unless that calls `preventDefault`. |

Also exported: `useSidebar`.

## API

### Sidebar

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"left" \| "right"` | `"left"` | The edge the sidebar sits on, and the edge a phone's sheet slides in from. |
| `variant` | `"sidebar" \| "floating" \| "inset"` | `"sidebar"` | `sidebar` is attached to its edge and bordered; `floating` is detached, with a ring and a shadow; `inset` is detached and sits behind a `SidebarInset`. |
| `collapsible` | `"offcanvas" \| "icon" \| "none"` | `"offcanvas"` | What collapsing does. `offcanvas` slides the sidebar out of view, `icon` shrinks it to a rail of icons, and `none` is never collapsible. |
| `mobileTitle` | `string` | `"Sidebar"` | The title that names the sheet on a phone. It is `sr-only`, read by assistive technology. |
| `mobileDescription` | `string` | `"Displays the mobile sidebar."` | The description of the sheet on a phone, `sr-only` like the title. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarGroupAction

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<button>`, so the action can be a link. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarGroupContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarGroupLabel

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<div>`, so the label can be a heading or a link. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarInput

Accepts everything `React.ComponentProps<typeof Input>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarInset

Accepts everything `React.ComponentProps<"main">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenu

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuAction

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<button>`, so the action can be a link. |
| `showOnHover` | `boolean` | `false` | Hides the action until the row is hovered or has focus inside it. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuBadge

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuButton

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<button>`, so the entry can be a link: the usual way to make it navigate. |
| `isActive` | `boolean` | `false` | Marks the entry for the current page: it takes the active style and, with `asChild`, `aria-current="page"`. |
| `tooltip` | `string \| React.ComponentProps<typeof TooltipContent>` | — | Names the button in a tooltip while the sidebar is collapsed to icons: a string, or the props of a `TooltipContent`. It is never shown on a phone. |
| `variant` | `"default" \| "outline"` | `"default"` | `default` is plain; `outline` draws a hairline around the button. |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | The button's height: `default`, `sm` or `lg`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuSkeleton

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showIcon` | `boolean` | `false` | Draws a square placeholder for an icon ahead of the text bar. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuSub

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuSubButton

Accepts everything `React.ComponentProps<"a">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | Renders the child element in place of the `<a>`, so a router link can be the entry. |
| `size` | `"sm" \| "md"` | `"md"` | The link's text size: `md` or the smaller `sm`. |
| `isActive` | `boolean` | `false` | Marks the link for the current page: it takes the active style and `aria-current="page"`. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarMenuSubItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarProvider

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | — | The first state. Left unset, the provider restores the last one from its cookie. |
| `open` | `boolean` | — | Whether the sidebar is expanded, to control it. Pair it with `onOpenChange`. |
| `onOpenChange` | `(open: boolean) => void` | — | Runs with the new state when the reader toggles the sidebar, by the trigger, the rail or the keyboard shortcut. |
| `persist` | `boolean` | `true` | Remembers the state in the `sidebar_state` cookie. `false` for a sidebar that should not. |
| `keyboardShortcut` | `string \| false` | `SIDEBAR_KEYBOARD_SHORTCUT` | The key that toggles the sidebar with ⌘ or Ctrl; `false` for none. It is ignored in a text field, a `select` and an editable region, and when something already handled the key. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarRail

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Toggle Sidebar"` | The rail's accessible name and tooltip. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

### SidebarTrigger

Accepts everything `React.ComponentProps<typeof Button>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `"Toggle Sidebar"` | The button's accessible name, as `sr-only` text: the button holds only an icon. |
| `className` | `string` | — | Classes added to the part, merged after its own through `cn`. |

## Variants

- `SidebarMenuButton` `variant`: `default` (default), `outline`
- `SidebarMenuButton` `size`: `default` (default), `sm`, `lg`

## State

- `SidebarProvider`: controlled with `open`, uncontrolled with `defaultOpen`; `onOpenChange` reports changes.

## Composition

- **Behaviour from:** `radix-ui/Slot`
- **Composes:** `Button`, `Input`, `Separator`, `Sheet`, `Skeleton`, `Tooltip`
- **`asChild`:** `SidebarGroupAction`, `SidebarGroupLabel`, `SidebarMenuAction`, `SidebarMenuButton`, `SidebarMenuSubButton`, `SidebarSeparator`, `SidebarTrigger`

## Guide

Demo `examples/catalog/src/demos/sidebar/overview.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@robomous/ui-core";
import { FolderIcon, HouseIcon, InboxIcon, SettingsIcon } from "@robomous/ui-core/icons";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
  { label: "Settings", icon: SettingsIcon },
];

/** An app shell: a labelled group with an active item, the page beside it and a trigger to collapse the panel. */
export default function Overview() {
  return (
    <div className="h-[22rem] w-full max-w-3xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider className="h-full min-h-0">
        <Sidebar collapsible="icon" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active} tooltip={label}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <span className="text-sm font-medium">Dashboard</span>
          </header>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
```

### Usage

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@robomous/ui-core";
import { HouseIcon } from "@robomous/ui-core/icons";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <HouseIcon />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
```

> **Note: The panel is fixed to the viewport**
>
> `collapsible="offcanvas"` and `"icon"` render the panel `position: fixed`, which is right for a
> real app shell. The demos on this page sit inside a bordered box instead, so each wraps its shell in a
> box with `contain-layout` (a new containing block for the fixed panel) and gives `Sidebar`
> `className="h-full"`. In your app, leave both off.

> **Note: It remembers where the reader left it**
>
> Uncontrolled and without `defaultOpen`, `SidebarProvider` restores the last state from the
> `sidebar_state` cookie before the first paint, and writes it on every toggle. A server that reads
> the cookie can pass `defaultOpen` itself so the first HTML already matches. `persist={false}`
> turns both off; the secondary demos on this page use it, along with `keyboardShortcut={false}`,
> so they don't share one state and one shortcut.

### Composition

```text
SidebarProvider
├─ Sidebar
│  ├─ SidebarHeader / SidebarFooter
│  ├─ SidebarInput
│  ├─ SidebarContent
│  │  └─ SidebarGroup
│  │     ├─ SidebarGroupLabel / SidebarGroupAction
│  │     └─ SidebarGroupContent
│  │        └─ SidebarMenu
│  │           └─ SidebarMenuItem
│  │              ├─ SidebarMenuButton
│  │              ├─ SidebarMenuAction / SidebarMenuBadge
│  │              ├─ SidebarMenuSkeleton
│  │              └─ SidebarMenuSub
│  │                 └─ SidebarMenuSubItem → SidebarMenuSubButton
│  ├─ SidebarSeparator
│  └─ SidebarRail
├─ SidebarTrigger
└─ SidebarInset
```

### Examples

#### Groups, actions and sub-menus

The parts a full navigation tree uses: a search input in the header, a labelled group with its
own `SidebarGroupAction`, an active item wearing a `SidebarMenuBadge`, an item with a
hover-revealed `SidebarMenuAction` and a `SidebarMenuSub`, and a footer row. This one uses
`collapsible="none"`, a fixed panel that never moves, so it can sit in the flow of a document.

Demo `examples/catalog/src/demos/sidebar/anatomy.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
} from "@robomous/ui-core";
import {
  FolderIcon,
  InboxIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SettingsIcon,
} from "@robomous/ui-core/icons";

/** Header input, a group with an action, an active item with a badge, a hover action with a sub-menu, and a footer. */
export default function Anatomy() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="h-[26rem] w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarHeader>
          <SidebarInput placeholder="Search" aria-label="Search" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupAction title="Add item">
              <PlusIcon />
              <span className="sr-only">Add item</span>
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <InboxIcon />
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FolderIcon />
                    <span>Projects</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction showOnHover title="More">
                    <MoreHorizontalIcon />
                    <span className="sr-only">More</span>
                  </SidebarMenuAction>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#active" isActive>
                        Active
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#archived">Archived</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <SettingsIcon />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  );
}
```

#### Collapsing to icons

`collapsible="icon"` shrinks the panel to `--sidebar-width-icon` and keeps only the icons; the
default, `"offcanvas"`, hides it entirely. The `SidebarTrigger`, the `SidebarRail` along the edge
and `⌘/Ctrl+B` all call the same `toggleSidebar`. Pass `open` and `onOpenChange` to own the state,
and `tooltip` on each button to name it while collapsed; the provider already supplies the tooltip
context, so there is nothing to wrap.

Demo `examples/catalog/src/demos/sidebar/collapsing.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@robomous/ui-core";
import { FolderIcon, HouseIcon, InboxIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
];

/** `collapsible="icon"` keeps the icons; `tooltip` on each button names it while collapsed. The trigger and the rail toggle it. */
export default function Collapsing() {
  const [open, setOpen] = useState(false);

  return (
    <div className="h-[16rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider
        persist={false}
        keyboardShortcut={false}
        open={open}
        onOpenChange={setOpen}
        className="h-full min-h-0 w-full"
      >
        <Sidebar collapsible="icon" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active} tooltip={label}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <div className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <span className="text-muted-foreground">
              {open ? "Expanded" : "Collapsed to icons"}
            </span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
```

#### Inset

`variant="inset"` paints the sidebar's own surface behind the page and turns `SidebarInset` into
a rounded card on top of it, with a margin around it. Reach for it when the shell should feel like
a frame around the work instead of a column beside it.

Demo `examples/catalog/src/demos/sidebar/inset.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@robomous/ui-core";
import { FolderIcon, HouseIcon, InboxIcon } from "@robomous/ui-core/icons";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
];

/** `variant="inset"` turns the page into a rounded card sitting on the sidebar's own surface. */
export default function Inset() {
  return (
    <div className="h-[16rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0 w-full">
        <Sidebar variant="inset" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <span className="text-sm font-medium">Dashboard</span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
```

#### Floating

`variant="floating"` lifts the panel off the page's edge into its own ringed, shadowed box instead
of sharing a border with it. `side="right"` mirrors which edge it docks to, which suits an
inspector beside a canvas rather than primary navigation.

Demo `examples/catalog/src/demos/sidebar/floating.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@robomous/ui-core";
import { FolderIcon, HouseIcon, InboxIcon } from "@robomous/ui-core/icons";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
];

/** `variant="floating"` lifts the panel off the edge into its own ringed box; `side="right"` docks it opposite the content. */
export default function Floating() {
  return (
    <div className="h-[16rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0 w-full">
        <SidebarInset>
          <div className="flex h-12 items-center justify-between gap-2 border-b px-3">
            <span className="text-sm font-medium">Dashboard</span>
            <SidebarTrigger />
          </div>
        </SidebarInset>
        <Sidebar side="right" variant="floating" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  );
}
```

#### Menu button sizes

Three heights for `SidebarMenuButton`: `sm` for dense secondary lists, `default` for navigation,
`lg` for a two-line row such as a workspace switcher or the signed-in user.

Demo `examples/catalog/src/demos/sidebar/sizes.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@robomous/ui-core";
import { FolderIcon } from "@robomous/ui-core/icons";

const sizes = ["sm", "default", "lg"] as const;

/** Three heights, each tagged with its name: `sm` for dense lists, `default` for navigation, `lg` for a two-line row. */
export default function Sizes() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {sizes.map((size) => (
                  <SidebarMenuItem key={size}>
                    <SidebarMenuButton size={size}>
                      <FolderIcon />
                      {size === "lg" ? (
                        <div className="grid flex-1 text-left leading-tight">
                          <span className="truncate font-medium">Projects</span>
                          <span className="truncate text-sidebar-foreground/70">Description</span>
                        </div>
                      ) : (
                        <span>Projects</span>
                      )}
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{size}</SidebarMenuBadge>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
```

#### Outline

`variant="outline"` rings a menu button with `--sidebar-border` instead of leaving it flat until
hover, for an item that should read as a control rather than a destination: a data source, a
switcher. The top group shows the flat default for comparison.

Demo `examples/catalog/src/demos/sidebar/outline.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
} from "@robomous/ui-core";
import { FolderIcon } from "@robomous/ui-core/icons";

/** `variant="outline"` rings a menu button with `--sidebar-border` instead of filling it on hover, for an item that reads as a control. */
export default function Outline() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>outline</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton variant="outline">
                    <FolderIcon />
                    <span>Option 1</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton variant="outline" isActive>
                    <FolderIcon />
                    <span>Option 2</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel>default</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <FolderIcon />
                    <span>Option 1</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <FolderIcon />
                    <span>Option 2</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
```

#### Loading

`SidebarMenuSkeleton` stands in for a row before its label is known; `showIcon` reserves the space
the icon will take once it lands. Each skeleton takes its own width between 50% and 90%, fixed by its place in the tree so the server
and the browser agree on it and the placeholder doesn't read as a table.

Demo `examples/catalog/src/demos/sidebar/loading.tsx`:

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarProvider,
  SidebarSeparator,
} from "@robomous/ui-core";

/** `SidebarMenuSkeleton` stands in for a row before its label is known; `showIcon` reserves space for the icon that will land once it does. */
export default function Loading() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>With icon</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {Array.from({ length: 3 }).map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <SidebarMenuSkeleton showIcon />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel>Without icon</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {Array.from({ length: 2 }).map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <SidebarMenuSkeleton />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  );
}
```

### Guidelines

**Do**

- Group related destinations under a `SidebarGroupLabel` and mark the current page with `isActive`.
- Use `collapsible="icon"` for shells people live in, and give every button a `tooltip`.
- Wrap an icon-only action in `sr-only` text so its name is announced.
- Put the signed-in user and workspace switcher in `SidebarHeader` and `SidebarFooter`.

**Don't**

- Don't nest more than one `SidebarMenuSub` level; deeper trees belong on a page.
- Don't let two sidebars on one page both answer ⌘/Ctrl+B; pass `keyboardShortcut={false}` to all but one.
- Don't use a sidebar for in-page tabs or a table of contents; it navigates the whole app.
- Don't put page content in the panel; it is for navigation and context only.

### Accessibility

Navigation links belong in a list: `SidebarMenu` renders a `ul` and each `SidebarMenuItem` an `li`.
`isActive` sets `data-active` for styling and, on a link (`SidebarMenuSubButton`, or
`SidebarMenuButton` with `asChild`), `aria-current="page"` too. A plain `SidebarMenuButton` is a
button, not always a page, so its selected state is yours to word: pass `aria-current` or
`aria-pressed` yourself. Every raw button renders `type="button"`, so none submits a surrounding
form. Below 768px the panel becomes a modal `Sheet`, with a visually hidden title, focus trapping
and Escape to close. `SidebarTrigger` and `SidebarRail` carry a "Toggle Sidebar" name, and announce
the state with `aria-expanded` and the panel they control with `aria-controls`. Those words are
props, for another language: `label` on the trigger and the rail, `mobileTitle` and
`mobileDescription` on `Sidebar` for the Sheet.

| Key | Action |
| --- | --- |
| ⌘+B / Ctrl+B | Toggles the sidebar from anywhere on the page except a text field, a select or an editable region, where it belongs to the writer. `keyboardShortcut` picks another key, or `false` for none. |
| Tab / Shift+Tab | Moves through the menu buttons and links in order. |
| Enter / Space | Activates the focused button or trigger. |
| Esc | Closes the mobile sheet. |

## Related

- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
- [Collapsible](collapsible.md): One trigger and one region that opens and closes without moving what follows in one frame, for a disclosure that is not a stack of headings.
