import {
  Sidebar,
  SidebarBrand,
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
  SidebarRail,
} from "@robomous/ui-core";
import { BotIcon, FolderIcon, HouseIcon, InboxIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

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
 * `collapsible="icon"` keeps the icons; `tooltip` on each button names it while collapsed. The
 * brand row's button collapses it, and the logo, which is the button while collapsed, expands it.
 */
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
          <div className="flex h-12 items-center gap-2 border-b px-3 max-md:ps-9">
            <SidebarEdgeTrigger />
            <span className="text-muted-foreground">
              {open ? "Expanded" : "Collapsed to icons"}
            </span>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
