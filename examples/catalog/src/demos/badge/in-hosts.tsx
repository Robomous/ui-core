import {
  Badge,
  DataTable,
  DataTableContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  createDataTableColumnHelper,
} from "@robomous/ui-core";
import { BotIcon, FolderKanbanIcon, WorkflowIcon } from "@robomous/ui-core/icons";

type Robot = { id: string; zone: string; alerts: number };

const ROBOTS: Robot[] = [
  { id: "AMR-07", zone: "B · Picking", alerts: 0 },
  { id: "FLT-03", zone: "A · Inbound", alerts: 14 },
];

const column = createDataTableColumnHelper<Robot>();
const columns = column.columns([
  column.accessor("id", {
    header: "Robot",
    cell: (info) => <span className="font-mono">{info.getValue()}</span>,
  }),
  column.accessor("zone", { header: "Zone" }),
  column.accessor("alerts", {
    header: "Alerts",
    cell: (info) => <Badge variant="count">{info.getValue()}</Badge>,
    meta: { align: "end" },
  }),
]);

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

      {/* FLT-03 is selected without a checkbox column: a selected row's surface, for the badge on it. */}
      <DataTable
        columns={columns}
        data={ROBOTS}
        getRowId={(robot) => robot.id}
        sortable={false}
        paginated={false}
        defaultRowSelection={{ "FLT-03": true }}
      >
        <DataTableContent aria-label="Robots and their alerts" />
      </DataTable>
    </div>
  );
}
