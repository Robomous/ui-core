import {
  Badge,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@robomous/ui-core";
import { BotIcon, FolderKanbanIcon, WorkflowIcon } from "@robomous/ui-core/icons";

/** A `count` badge in the other hosts it knows: tabs, sidebar rows and table cells. */
export default function InHosts() {
  return (
    <div className="grid min-w-0 gap-6">
      <Tabs defaultValue="flows">
        <TabsList>
          <TabsTrigger value="flows">
            Flows
            <Badge variant="count">24</Badge>
          </TabsTrigger>
          <TabsTrigger value="deploys">
            Deploys
            <Badge variant="count">3</Badge>
          </TabsTrigger>
          <TabsTrigger value="inspection">
            Inspection
            <Badge variant="count">New</Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="flows">24 flows, 3 waiting to deploy.</TabsContent>
      </Tabs>

      <SidebarProvider persist={false} keyboardShortcut={false} className="min-h-0">
        <nav aria-label="Project" className="w-full max-w-64 rounded-lg bg-sidebar p-1">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <FolderKanbanIcon />
                <span className="flex-1">Projects</span>
                <Badge variant="count">12</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <WorkflowIcon />
                <span className="flex-1">Flows</span>
                <Badge variant="count">24</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <BotIcon />
                <span className="flex-1">Robots</span>
                <Badge variant="count">New</Badge>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </nav>
      </SidebarProvider>

      <div className="overflow-x-auto rounded-lg border">
        <Table aria-label="Robots and their alerts">
          <TableHeader>
            <TableRow>
              <TableHead>Robot</TableHead>
              <TableHead>Zone</TableHead>
              <TableHead className="text-right">Alerts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono">AMR-07</TableCell>
              <TableCell>B · Picking</TableCell>
              <TableCell className="text-right">
                <Badge variant="count">0</Badge>
              </TableCell>
            </TableRow>
            <TableRow data-state="selected">
              <TableCell className="font-mono">FLT-03</TableCell>
              <TableCell>A · Inbound</TableCell>
              <TableCell className="text-right">
                <Badge variant="count">14</Badge>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
