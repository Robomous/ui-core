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
