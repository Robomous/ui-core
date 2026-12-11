import {
  Sidebar,
  SidebarBrand,
  SidebarContent,
  SidebarEdgeTrigger,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
} from "@robomous/ui-core";
import {
  BotIcon,
  ChevronsUpDownIcon,
  FolderIcon,
  HouseIcon,
  InboxIcon,
  SettingsIcon,
} from "@robomous/ui-core/icons";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
  { label: "Settings", icon: SettingsIcon },
];

/** The product's mark, on the sidebar's primary role. */
function Mark() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
      <BotIcon className="size-4" />
    </span>
  );
}

/**
 * An app shell: the brand row holds the button that collapses the panel, and collapsed to icons
 * the logo expands it again. On a phone the panel is a Sheet, opened from a tab on the screen's
 * edge.
 */
export default function Overview() {
  return (
    <div className="h-[22rem] w-full max-w-3xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider className="h-full min-h-0">
        <Sidebar collapsible="icon" className="h-full">
          <SidebarHeader>
            <SidebarBrand logo={<Mark />}>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton size="lg">
                    <Mark />
                    <span className="grid flex-1 text-left leading-tight">
                      <span className="truncate font-medium">Robomous</span>
                      <span className="truncate font-mono text-sidebar-foreground/70">
                        almacen-norte
                      </span>
                    </span>
                    <ChevronsUpDownIcon className="ms-auto" />
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarBrand>
          </SidebarHeader>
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
          <SidebarEdgeTrigger />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center gap-2 border-b px-3 max-md:ps-9">
            <SidebarEdgeTrigger />
            <span className="text-sm font-medium">Dashboard</span>
          </header>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
