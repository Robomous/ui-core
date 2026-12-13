import { FilterBar, type FilterBarFilter } from "@robomous/ui-core";
import { CalendarIcon, CircleDashedIcon, UserRoundIcon } from "@robomous/ui-core/icons";

const filters: FilterBarFilter[] = [
  {
    id: "status",
    label: "Status",
    type: "options",
    quick: true,
    icon: <CircleDashedIcon />,
    options: [
      { value: "paid", label: "Paid" },
      { value: "overdue", label: "Overdue" },
      { value: "pending", label: "Pending" },
    ],
  },
  {
    id: "owner",
    label: "Owner",
    type: "options",
    quick: true,
    icon: <UserRoundIcon />,
    options: [
      { value: "lh", label: "Lucía Herrera" },
      { value: "mr", label: "Mateo Ríos" },
    ],
  },
  {
    id: "date",
    label: "Date",
    type: "date-range",
    quick: true,
    icon: <CalendarIcon />,
    presets: [{ value: "7d", label: "Last 7 days" }],
  },
  {
    id: "client",
    label: "Client",
    type: "options",
    options: [{ value: "delta", label: "Delta Stores" }],
  },
];

/**
 * In a narrow container, a phone or a side panel, the search takes a row of its own and the pills
 * wrap under it. The bar measures its container, not the viewport.
 */
export default function Narrow() {
  return (
    <div className="w-full max-w-[22rem] rounded-xl border p-3">
      <FilterBar
        filters={filters}
        defaultValues={{ status: ["paid", "overdue", "pending"] }}
        resultCount={18}
        totalCount={128}
      />
    </div>
  );
}
