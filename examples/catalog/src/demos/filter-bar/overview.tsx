import {
  Avatar,
  AvatarFallback,
  Badge,
  FilterBar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  resolveFilterBarDateRange,
  type FilterBarDateRange,
  type FilterBarDateRangeFilter,
  type FilterBarFilter,
  type FilterBarNumberRange,
  type FilterBarValues,
} from "@robomous/ui-core";
import {
  BanknoteIcon,
  Building2Icon,
  CalendarIcon,
  CircleDashedIcon,
  UserRoundIcon,
  WarehouseIcon,
} from "@robomous/ui-core/icons";
import { useState } from "react";

/** The demo's "today", fixed so the date presets give the same rows on every load. */
const TODAY = "2026-12-11";

function daysBefore(days: number) {
  const date = new Date(`${TODAY}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

const STATUSES = {
  paid: { label: "Paid", badge: "success", dot: "bg-success" },
  overdue: { label: "Overdue", badge: "destructive", dot: "bg-destructive" },
  pending: { label: "Pending", badge: "warning", dot: "bg-warning" },
  draft: { label: "Draft", badge: "quiet", dot: "bg-muted-foreground/50" },
} as const;

const PEOPLE = [
  { value: "lh", label: "Lucía Herrera", role: "Key accounts" },
  { value: "mr", label: "Mateo Ríos", role: "Fleet support" },
  { value: "ac", label: "Ana Cárdenas", role: "Billing" },
];

const CLIENTS = ["Delta Stores", "North Logistics", "Polar Cold Chain", "Amber Supply"];
const SITES = ["Monterrey", "Guadalajara", "Querétaro"];

type Status = keyof typeof STATUSES;

const ORDERS: {
  id: string;
  concept: string;
  client: string;
  site: string;
  status: Status;
  owner: string;
  date: string;
  amount: number;
}[] = [
  ["ORD-1042", "Preventive maintenance", 0, 0, "paid", "lh", 0, 4800],
  ["ORD-1041", "Monthly fleet rental", 1, 1, "overdue", "mr", 1, 52000],
  ["ORD-1040", "Battery replacement", 2, 2, "pending", "ac", 2, 9600],
  ["ORD-1039", "LIDAR calibration", 3, 0, "paid", "mr", 4, 3200],
  ["ORD-1038", "Charging station", 0, 1, "paid", "lh", 6, 21500],
  ["ORD-1037", "Orchestration licence", 1, 2, "draft", "ac", 9, 14000],
  ["ORD-1036", "Warehouse mapping", 2, 0, "overdue", "lh", 12, 7400],
  ["ORD-1035", "WMS integration", 3, 1, "paid", "ac", 15, 38000],
  ["ORD-1034", "Gripper parts", 0, 2, "pending", "mr", 21, 2600],
  ["ORD-1033", "24/7 support", 1, 0, "paid", "lh", 27, 18000],
  ["ORD-1032", "Preventive maintenance", 2, 1, "paid", "mr", 33, 4800],
  ["ORD-1031", "Monthly fleet rental", 3, 2, "overdue", "ac", 41, 52000],
].map(([id, concept, client, site, status, owner, ago, amount]) => ({
  id: id as string,
  concept: concept as string,
  client: CLIENTS[client as number]!,
  site: SITES[site as number]!,
  status: status as Status,
  owner: owner as string,
  date: daysBefore(ago as number),
  amount: amount as number,
}));

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .join("");

const DATE_FILTER: FilterBarDateRangeFilter = {
  id: "date",
  label: "Date",
  type: "date-range",
  quick: true,
  icon: <CalendarIcon />,
  max: TODAY,
  presets: [
    { value: "today", label: "Today", range: () => ({ from: TODAY, to: TODAY }) },
    { value: "7d", label: "Last 7 days", range: () => ({ from: daysBefore(6), to: TODAY }) },
    { value: "30d", label: "Last 30 days", range: () => ({ from: daysBefore(29), to: TODAY }) },
  ],
};

/** Whether an order passes every filter but `skip`, which is how each option counts its rows. */
function matches(
  order: (typeof ORDERS)[number],
  values: FilterBarValues,
  query: string,
  skip = "",
) {
  for (const key of ["status", "owner", "client", "site"] as const) {
    const chosen = values[key] as string[] | undefined;
    if (key !== skip && chosen && !chosen.includes(order[key])) return false;
  }
  if (skip !== "date") {
    const { from, to } = resolveFilterBarDateRange(DATE_FILTER, values.date as FilterBarDateRange);
    if ((from && order.date < from) || (to && order.date > to)) return false;
  }
  const amount = values.amount as FilterBarNumberRange | undefined;
  if (amount?.min != null && order.amount < amount.min) return false;
  if (amount?.max != null && order.amount > amount.max) return false;
  const words = query.trim().toLowerCase();
  return !words || `${order.id} ${order.concept} ${order.client}`.toLowerCase().includes(words);
}

/** An order list with every kind of filter, the search and the count, filtering a table. */
export default function Overview() {
  const [values, setValues] = useState<FilterBarValues>({ status: ["paid", "overdue"] });
  const [query, setQuery] = useState("");
  const rows = ORDERS.filter((order) => matches(order, values, query));
  const count = (key: "status" | "owner" | "client" | "site", value: string) =>
    ORDERS.filter((order) => order[key] === value && matches(order, values, query, key)).length;

  const filters: FilterBarFilter[] = [
    {
      id: "status",
      label: "Status",
      type: "options",
      quick: true,
      icon: <CircleDashedIcon />,
      options: Object.entries(STATUSES).map(([value, status]) => ({
        value,
        label: status.label,
        count: count("status", value),
        icon: <span className={`size-2 rounded-full ${status.dot}`} />,
      })),
    },
    {
      id: "owner",
      label: "Owner",
      type: "options",
      quick: true,
      icon: <UserRoundIcon />,
      options: PEOPLE.map((person) => ({
        value: person.value,
        label: person.label,
        description: person.role,
        count: count("owner", person.value),
        icon: (
          <Avatar size="sm" className="size-5">
            <AvatarFallback className="text-[0.5625rem]">{initials(person.label)}</AvatarFallback>
          </Avatar>
        ),
      })),
    },
    DATE_FILTER,
    {
      id: "amount",
      label: "Amount",
      type: "number-range",
      quick: true,
      icon: <BanknoteIcon />,
      min: 0,
      step: 1000,
      format: { style: "currency", currency: "USD", maximumFractionDigits: 0 },
      presets: [
        { label: "Under $5,000", max: 5000 },
        { label: "$5,000 – $20,000", min: 5000, max: 20000 },
        { label: "Over $20,000", min: 20000 },
      ],
    },
    {
      id: "client",
      label: "Client",
      type: "options",
      icon: <Building2Icon />,
      options: CLIENTS.map((client) => ({
        value: client,
        label: client,
        count: count("client", client),
      })),
    },
    {
      id: "site",
      label: "Site",
      type: "options",
      icon: <WarehouseIcon />,
      options: SITES.map((site) => ({ value: site, label: site, count: count("site", site) })),
    },
  ];

  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar
        filters={filters}
        values={values}
        onValuesChange={setValues}
        query={query}
        onQueryChange={setQuery}
        searchPlaceholder="Search orders"
        resultCount={rows.length}
        totalCount={ORDERS.length}
        locale="en-US"
      />
      <Table aria-label="Service orders">
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead className="max-sm:hidden">Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium tabular-nums">{order.id}</span>
                  <span className="text-muted-foreground">{order.concept}</span>
                </div>
              </TableCell>
              <TableCell className="max-sm:hidden">{order.client}</TableCell>
              <TableCell>
                <Badge variant={STATUSES[order.status].badge}>{STATUSES[order.status].label}</Badge>
              </TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {money.format(order.amount)}
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No order matches. Remove a filter or change the search.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
