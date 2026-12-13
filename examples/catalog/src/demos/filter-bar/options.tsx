import { FilterBar, type FilterBarFilter, type FilterBarValues } from "@robomous/ui-core";
import { CpuIcon, MapPinIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const filters: FilterBarFilter[] = [
  {
    id: "model",
    label: "Model",
    type: "options",
    quick: true,
    icon: <CpuIcon />,
    options: [
      { value: "amr-200", label: "AMR-200", description: "Pallet mover", count: 14 },
      { value: "amr-400", label: "AMR-400", description: "Heavy pallet mover", count: 6 },
      { value: "picker", label: "Picker", description: "Shelf picking arm", count: 9 },
      { value: "tug", label: "Tug", description: "Cart towing", count: 3 },
    ],
  },
  {
    // One value at most: choosing closes the editor.
    id: "site",
    label: "Site",
    type: "options",
    quick: true,
    multiple: false,
    icon: <MapPinIcon />,
    options: [
      { value: "mty", label: "Monterrey", keywords: ["MTY"] },
      { value: "gdl", label: "Guadalajara", keywords: ["GDL"] },
      { value: "qro", label: "Querétaro", keywords: ["QRO"] },
    ],
  },
];

/** Options filters: a checklist of several values, and one with `multiple: false`. */
export default function Options() {
  const [values, setValues] = useState<FilterBarValues>({ model: ["amr-200", "picker"] });
  return (
    <div className="flex w-full flex-col gap-3">
      <FilterBar filters={filters} values={values} onValuesChange={setValues} showSearch={false} />
      <pre className="rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
        {JSON.stringify(values)}
      </pre>
    </div>
  );
}
