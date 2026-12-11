import {
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@robomous/ui-core";
import { ServerIcon, SunriseIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

type Status = "online" | "charging" | "fault";

const STATUS_LABEL: Record<Status, string> = {
  online: "Online",
  charging: "Charging",
  fault: "Fault",
};
const STATUS_BADGE = { online: "success", charging: "info", fault: "destructive" } as const;

const ROBOTS: { id: string; zone: string; status: Status }[] = [
  { id: "AMR-07", zone: "Aisle 4", status: "online" },
  { id: "AMR-12", zone: "Dock B", status: "charging" },
  { id: "AMR-21", zone: "Picking 2", status: "online" },
  { id: "AGV-05", zone: "Outbound", status: "fault" },
];

/**
 * Each select opens on the side its place calls for: the toolbar filter below and aligned to its
 * end, the status bar selects upward, away from the edge of the window.
 */
export default function Placement() {
  const [status, setStatus] = useState<"all" | Status>("all");
  const robots = ROBOTS.filter((robot) => status === "all" || robot.status === status);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <span className="font-medium">Fleet · almacen-norte</span>
        <Select value={status} onValueChange={(value) => setStatus(value as typeof status)}>
          <SelectTrigger size="sm" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="bottom" align="end">
            <SelectItem value="all">All statuses</SelectItem>
            {(Object.keys(STATUS_LABEL) as Status[]).map((value) => (
              <SelectItem key={value} value={value}>
                {STATUS_LABEL[value]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ul className="divide-y">
        {robots.map((robot) => (
          <li key={robot.id} className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="font-mono">{robot.id}</span>
            <span className="text-muted-foreground">{robot.zone}</span>
            <Badge variant={STATUS_BADGE[robot.status]}>{STATUS_LABEL[robot.status]}</Badge>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-1 border-t bg-muted/40 px-2 py-1">
        <Select defaultValue="production">
          <SelectTrigger size="sm" aria-label="Environment">
            <ServerIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="production">Production</SelectItem>
            <SelectItem value="staging">Staging</SelectItem>
            <SelectItem value="simulation">Simulation</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="morning">
          <SelectTrigger size="sm" aria-label="Shift">
            <SunriseIcon />
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="top">
            <SelectItem value="morning">Morning shift</SelectItem>
            <SelectItem value="afternoon">Afternoon shift</SelectItem>
            <SelectItem value="night">Night shift</SelectItem>
          </SelectContent>
        </Select>
        <span className="ml-auto pr-1 text-muted-foreground">Synced 12s ago</span>
      </div>
    </div>
  );
}
