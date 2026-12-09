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
