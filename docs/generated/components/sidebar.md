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
| `Sidebar` | `sidebar`, `sidebar-gap`, `sidebar-container`, `sidebar-inner` | — |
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
| `SidebarRail` | `sidebar-rail` | — |
| `SidebarSeparator` | `sidebar-separator` | — |
| `SidebarTrigger` | `sidebar-trigger` | — |

Also exported: `useSidebar`.

## API

### Sidebar

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `"left" \| "right"` | `"left"` | — |
| `variant` | `"sidebar" \| "floating" \| "inset"` | `"sidebar"` | — |
| `collapsible` | `"offcanvas" \| "icon" \| "none"` | `"offcanvas"` | — |
| `className` | `string` | — | — |

### SidebarContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarFooter

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarGroup

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarGroupAction

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### SidebarGroupContent

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarGroupLabel

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### SidebarHeader

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarInput

Accepts everything `React.ComponentProps<typeof Input>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarInset

Accepts everything `React.ComponentProps<"main">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarMenu

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarMenuAction

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `showOnHover` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### SidebarMenuBadge

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarMenuButton

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `isActive` | `boolean` | `false` | — |
| `tooltip` | `string \| React.ComponentProps<typeof TooltipContent>` | — | — |
| `variant` | `"default" \| "outline"` | `"default"` | — |
| `size` | `"default" \| "sm" \| "lg"` | `"default"` | — |
| `className` | `string` | — | — |

### SidebarMenuItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarMenuSkeleton

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `showIcon` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### SidebarMenuSub

Accepts everything `React.ComponentProps<"ul">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarMenuSubButton

Accepts everything `React.ComponentProps<"a">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `asChild` | `boolean` | `false` | — |
| `size` | `"sm" \| "md"` | `"md"` | — |
| `isActive` | `boolean` | `false` | — |
| `className` | `string` | — | — |

### SidebarMenuSubItem

Accepts everything `React.ComponentProps<"li">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarProvider

Accepts everything `React.ComponentProps<"div">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | — | The first state. Left unset, the provider restores the last one from its cookie. |
| `open` | `boolean` | — | — |
| `onOpenChange` | `(open: boolean) => void` | — | — |
| `persist` | `boolean` | `true` | Remembers the state in the `sidebar_state` cookie. `false` for a sidebar that should not. |
| `keyboardShortcut` | `string \| false` | `SIDEBAR_KEYBOARD_SHORTCUT` | The key that toggles the sidebar with ⌘ or Ctrl; `false` for none. |
| `className` | `string` | — | — |

### SidebarRail

Accepts everything `React.ComponentProps<"button">` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarSeparator

Accepts everything `React.ComponentProps<typeof Separator>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

### SidebarTrigger

Accepts everything `React.ComponentProps<typeof Button>` does, plus:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | — |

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
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Progress,
  Separator,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@robomous/ui-core";
import {
  ActivityIcon,
  BotIcon,
  BoxIcon,
  ChevronsUpDownIcon,
  DatabaseIcon,
  RocketIcon,
  RouteIcon,
} from "@robomous/ui-core/icons";

const platform = [
  { label: "Datasets", icon: DatabaseIcon },
  { label: "Models", icon: BoxIcon },
  { label: "Training runs", icon: ActivityIcon, active: true },
  { label: "Deployments", icon: RocketIcon },
];

const fleet = [
  { label: "Robots", icon: BotIcon },
  { label: "Missions", icon: RouteIcon },
];

const samples = [
  {
    src: "/assets/frames/dock.svg",
    caption: "cam-b07 · Dock A",
    box: { left: 31.2, top: 46.2, width: 6.9, height: 30.1 },
  },
  {
    src: "/assets/frames/aisle.svg",
    caption: "cam-a12 · Aisle 14",
    box: { left: 51, top: 36.2, width: 4.2, height: 15.1 },
  },
  {
    src: "/assets/frames/yard.svg",
    caption: "cam-y03 · Yard",
    box: { left: 54.1, top: 73, width: 20.6, height: 7.3 },
  },
];

/** An app shell: site switcher in the header, labelled groups with an active item and badges, the signed-in person in the footer, and the page beside it. */
export default function Overview() {
  return (
    <div className="h-[26rem] w-full max-w-3xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider className="h-full min-h-0">
        <Sidebar collapsible="icon" className="h-full">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip="Monterrey DC-2">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                    <BotIcon />
                  </div>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-medium">Robomous</span>
                    <span className="truncate text-sidebar-foreground/70">Monterrey DC-2</span>
                  </div>
                  <ChevronsUpDownIcon className="ml-auto" />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Platform</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {platform.map(({ label, icon: Icon, active }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active} tooltip={label}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                      {label === "Training runs" ? <SidebarMenuBadge>3</SidebarMenuBadge> : null}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>Fleet</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {fleet.map(({ label, icon: Icon }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton tooltip={label}>
                        <Icon />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip="Sofia Brennan">
                  <Avatar>
                    <AvatarImage src="/assets/people/sofia-brennan.svg" alt="" />
                    <AvatarFallback>SB</AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate font-medium">Sofia Brennan</span>
                    <span className="truncate text-sidebar-foreground/70">Ops lead</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
            <span className="text-sm font-medium">Training runs</span>
          </header>
          <div className="flex flex-col gap-4 p-4">
            <div className="flex items-start gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-mono text-sm">detector-v3.2 · run-0419</span>
                <span className="text-muted-foreground">
                  pallet-detection · started 2h ago by Daniel Okafor
                </span>
              </div>
              <Badge variant="info">running</Badge>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Progress</span>
                <span className="tabular-nums">Epoch 42 of 120</span>
              </div>
              <Progress value={35} aria-label="Run progress" />
            </div>
            <dl className="grid grid-cols-3 gap-3">
              {[
                ["mAP", "0.713"],
                ["Loss", "0.241"],
                ["GPU", "A100 · 87%"],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5 rounded-lg border p-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-sm font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid grid-cols-3 gap-3">
              {samples.map(({ src, caption, box }) => (
                <figure key={src} className="flex flex-col gap-1.5">
                  <div className="relative overflow-hidden rounded-md">
                    <img
                      src={src}
                      alt=""
                      className="aspect-video w-full object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                    <div
                      className="absolute rounded-xs border-2 border-info"
                      style={{
                        left: `${box.left}%`,
                        top: `${box.top}%`,
                        width: `${box.width}%`,
                        height: `${box.height}%`,
                      }}
                    />
                  </div>
                  <figcaption className="truncate text-muted-foreground">{caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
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
import { DatabaseIcon } from "@robomous/ui-core/icons";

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
                    <DatabaseIcon />
                    <span>Datasets</span>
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
> real app shell. The demos on this page sit inside a card instead, so each wraps its shell in a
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
  Avatar,
  AvatarFallback,
  AvatarImage,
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
  BotIcon,
  ChevronsUpDownIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RouteIcon,
  WrenchIcon,
} from "@robomous/ui-core/icons";

/** Header input, a group with an action, an active item with a badge, a hover action with a sub-menu, and the signed-in person in the footer. */
export default function Anatomy() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="h-[26rem] w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarHeader>
          <SidebarInput placeholder="Search robots, e.g. rb-07" aria-label="Search robots" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Fleet</SidebarGroupLabel>
            <SidebarGroupAction title="Add robot">
              <PlusIcon />
              <span className="sr-only">Add robot</span>
            </SidebarGroupAction>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <RouteIcon />
                    <span>Missions</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <BotIcon />
                    <span>Robots</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction showOnHover title="More">
                    <MoreHorizontalIcon />
                    <span className="sr-only">More</span>
                  </SidebarMenuAction>
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#on-mission" isActive>
                        On mission · 9
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#charging">Charging · 3</SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <WrenchIcon />
                    <span>Maintenance</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarSeparator />
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <Avatar>
                  <AvatarImage src="/assets/people/sofia-brennan.svg" alt="" />
                  <AvatarFallback>SB</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate font-medium">Sofia Brennan</span>
                  <span className="truncate text-sidebar-foreground/70">Ops lead · Monterrey</span>
                </div>
                <ChevronsUpDownIcon className="ml-auto" />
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
  Badge,
  Separator,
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
import { ActivityIcon, DatabaseIcon, RocketIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const runs = [
  { id: "run-0419", epoch: "42 / 120", map: "0.713", status: "running", tone: "info" },
  { id: "run-0412", epoch: "120 / 120", map: "0.702", status: "finished", tone: "success" },
  { id: "run-0405", epoch: "37 / 120", map: "0.488", status: "failed", tone: "destructive" },
] as const;

/** `collapsible="icon"` keeps the icons; `tooltip` on each button names it while collapsed. The trigger and the rail toggle it. */
export default function Collapsing() {
  const [open, setOpen] = useState(false);

  return (
    <div className="h-[18rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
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
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Training runs">
                      <ActivityIcon />
                      <span>Training runs</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Checkpoints">
                      <DatabaseIcon />
                      <span>Checkpoints</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Endpoints">
                      <RocketIcon />
                      <span>Endpoints</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <div className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 data-vertical:self-center" />
            <span className="font-mono text-sm font-medium">detector-v3.2</span>
            <Badge variant="quiet" className="ml-auto">
              {open ? "Expanded" : "Collapsed to icons"}
            </Badge>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <span className="text-sm font-medium">Training runs</span>
            <ul className="flex flex-col divide-y rounded-lg border">
              {runs.map(({ id, epoch, map, status, tone }) => (
                <li key={id} className="flex items-center gap-3 px-3 py-2">
                  <span className="font-mono">{id}</span>
                  <span className="ml-auto text-muted-foreground tabular-nums">
                    epoch {epoch} · mAP {map}
                  </span>
                  <Badge variant={tone} className="w-[4.5rem] justify-center">
                    {status}
                  </Badge>
                </li>
              ))}
            </ul>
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
  Badge,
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
import { BoxIcon, DatabaseIcon, TagIcon } from "@robomous/ui-core/icons";

const thumbnails = [
  ["/assets/frames/dock.svg", "Loading dock A with pallets staged by the roll-up doors"],
  ["/assets/frames/dock-2.svg", "Loading dock A from the far side, a pallet jack in the lane"],
  ["/assets/frames/floor.svg", "Storage bay B11 seen from above, a forklift in the travel lane"],
];

/** `variant="inset"` turns the page into a rounded card sitting on the sidebar's own surface. */
export default function Inset() {
  return (
    <div className="h-[20rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0 w-full">
        <Sidebar variant="inset" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive>
                      <DatabaseIcon />
                      <span>Datasets</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <TagIcon />
                      <span>Annotations</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <BoxIcon />
                      <span>Models</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <div className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <span className="text-sm font-medium">Datasets</span>
          </div>
          <div className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-sm">pallet-detection</span>
                <span className="text-muted-foreground">
                  Monterrey DC-2 · updated Oct 28, 14:32
                </span>
              </div>
              <Badge variant="success">approved</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {thumbnails.map(([src, alt]) => (
                <img
                  key={src}
                  src={src}
                  alt={alt}
                  loading="lazy"
                  className="aspect-video w-full rounded-md object-cover outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                />
              ))}
            </div>
            <dl className="grid grid-cols-3 gap-2">
              {[
                ["Frames", "18,204"],
                ["Batches", "41"],
                ["Classes", "5"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-2 px-0.5">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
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
  Badge,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@robomous/ui-core";
import { CameraIcon, LayersIcon, TagIcon } from "@robomous/ui-core/icons";

/** `variant="floating"` lifts the panel off the edge into its own ringed box; `side="right"` docks it opposite the content, as an inspector beside a canvas. */
export default function Floating() {
  return (
    <div className="h-[19rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0 w-full">
        <SidebarInset>
          <div className="flex h-12 items-center justify-between gap-2 border-b px-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-medium">frame-0417.jpg</span>
              <Badge variant="quiet">cam-b07</Badge>
            </div>
            <SidebarTrigger />
          </div>
          <div className="relative m-3 aspect-video overflow-hidden rounded-lg bg-muted">
            <img
              src="/assets/frames/dock.svg"
              alt="Loading dock A with two workers and pallets staged by the doors, annotated"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute top-[42.6%] left-[12.9%] h-[29%] w-[15.1%] rounded-sm border-2 border-info">
              <span className="absolute -top-5 -left-0.5 rounded-xs bg-info px-1 text-[0.625rem] text-background tabular-nums whitespace-nowrap">
                pallet 0.97
              </span>
            </div>
            <div className="absolute top-[46.2%] left-[31.2%] h-[30.1%] w-[6.9%] rounded-sm border-2 border-success">
              <span className="absolute -top-5 -left-0.5 rounded-xs bg-success px-1 text-[0.625rem] text-background tabular-nums whitespace-nowrap">
                person 0.94
              </span>
            </div>
            <div className="absolute top-[46.6%] left-[79%] h-[36%] w-[21%] rounded-sm border-2 border-warning">
              <span className="absolute -top-5 -left-0.5 rounded-xs bg-warning px-1 text-[0.625rem] text-background tabular-nums whitespace-nowrap">
                pallet 0.78
              </span>
            </div>
          </div>
        </SidebarInset>
        <Sidebar side="right" variant="floating" className="h-full">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Inspector</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive>
                      <TagIcon />
                      <span>Annotations</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>3</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <LayersIcon />
                      <span>Layers</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <CameraIcon />
                      <span>Camera</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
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
  Avatar,
  AvatarFallback,
  AvatarImage,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@robomous/ui-core";
import { ActivityIcon, ArchiveIcon } from "@robomous/ui-core/icons";

/** Three heights, each tagged with its name: `sm` for dense lists, `default` for navigation, `lg` for a two-line row such as the signed-in person. */
export default function Sizes() {
  return (
    <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0 w-auto">
      <Sidebar collapsible="none" className="w-64 rounded-lg ring-1 ring-sidebar-border">
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu button sizes</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="sm">
                    <ArchiveIcon />
                    <span>Archived runs</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>sm</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton size="default">
                    <ActivityIcon />
                    <span>Training runs</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>default</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg">
                    <Avatar>
                      <AvatarImage src="/assets/people/sofia-brennan.svg" alt="" />
                      <AvatarFallback>SB</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left leading-tight">
                      <span className="truncate font-medium">Sofia Brennan</span>
                      <span className="truncate text-sidebar-foreground/70">Ops lead</span>
                    </div>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>lg</SidebarMenuBadge>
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
import { CloudIcon, DatabaseIcon, HardDriveIcon } from "@robomous/ui-core/icons";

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
                    <DatabaseIcon />
                    <span className="font-mono">s3://vision-exports</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton variant="outline" isActive>
                    <CloudIcon />
                    <span className="font-mono">gcs://fleet-logs</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton variant="outline">
                    <HardDriveIcon />
                    <span className="font-mono">nas://lab-archive</span>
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
                    <DatabaseIcon />
                    <span className="font-mono">s3://vision-exports</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive>
                    <CloudIcon />
                    <span className="font-mono">gcs://fleet-logs</span>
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
the icon will take once it lands. Each skeleton picks its own width between 50% and 90%, so the
placeholder doesn't read as a table.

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
            <SidebarGroupLabel>Training runs</SidebarGroupLabel>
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
            <SidebarGroupLabel>Endpoints</SidebarGroupLabel>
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

Navigation links belong in a list: `SidebarMenu` renders a `ul` and each `SidebarMenuItem` an `li`,
and `isActive` sets `data-active` for styling, so also pass `aria-current="page"` on the link that
is current. Below 768px the panel becomes a modal `Sheet`, with a visually hidden title, focus
trapping and Escape to close. `SidebarTrigger` carries an `sr-only` "Toggle Sidebar" label.

| Key | Action |
| --- | --- |
| ⌘+B / Ctrl+B | Toggles the sidebar from anywhere on the page. `keyboardShortcut` picks another key, or `false` for none. |
| Tab / Shift+Tab | Moves through the menu buttons and links in order. |
| Enter / Space | Activates the focused button or trigger. |
| Esc | Closes the mobile sheet. |

## Related

- [Sheet](sheet.md): A panel that slides in from an edge of the viewport, sharing Dialog's overlay, focus trap and exit animation. `side` picks the edge, right by default, for work that needs more room than a dialog.
- [Tabs](tabs.md): Switches between panels that share one region, one visible at a time. Two `TabsList` looks and either orientation.
- [Breadcrumb](breadcrumb.md): A trail of links ending in the page you're on. The last crumb is a `BreadcrumbPage`, not a link, and the separators between crumbs are decorative.
- [Collapsible](collapsible.md): One trigger, one region, no styling. The primitive the Accordion is built from, for a disclosure that is not a stack of headings.
