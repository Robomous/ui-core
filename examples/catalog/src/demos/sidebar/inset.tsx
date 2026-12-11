import {
  Sidebar,
  SidebarBrand,
  SidebarBrandTrigger,
  SidebarContent,
  SidebarEdgeTrigger,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@robomous/ui-core";
import { BotIcon, FolderIcon, HouseIcon, InboxIcon } from "@robomous/ui-core/icons";

const items = [
  { label: "Dashboard", icon: HouseIcon, active: true },
  { label: "Projects", icon: FolderIcon },
  { label: "Inbox", icon: InboxIcon },
];

function Mark() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
      <BotIcon className="size-4" />
    </span>
  );
}

/**
 * `variant="inset"` turns the page into a rounded card sitting on the sidebar's own surface.
 * Off canvas, the panel leaves the screen when it collapses, so the logo that brings it back
 * sits in the page's header.
 */
export default function Inset() {
  return (
    <div className="h-[16rem] w-full max-w-2xl overflow-hidden rounded-lg border contain-layout">
      <SidebarProvider persist={false} keyboardShortcut={false} className="h-full min-h-0 w-full">
        <Sidebar variant="inset" className="h-full">
          <SidebarHeader>
            <SidebarBrand logo={<Mark />}>
              <div className="flex items-center gap-2">
                <Mark />
                <span className="truncate font-medium">Robomous</span>
              </div>
            </SidebarBrand>
          </SidebarHeader>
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
          <SidebarEdgeTrigger />
        </Sidebar>
        <SidebarInset>
          <div className="flex h-12 items-center gap-2 border-b px-3 max-md:ps-9">
            <SidebarEdgeTrigger />
            <SidebarBrandTrigger>
              <Mark />
            </SidebarBrandTrigger>
            <span className="text-sm font-medium">Dashboard</span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
