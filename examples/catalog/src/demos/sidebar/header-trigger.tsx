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

/** A `SidebarTrigger` in the page's header instead of the brand row: the one control in every state, on every breakpoint. */
export default function HeaderTrigger() {
  return (
    <div className="h-[22rem] w-full max-w-3xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0">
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
