import { Label, Switch } from "@robomous/ui-core";

/** `default` for settings rows, `sm` for dense lists such as a table cell or a sidebar. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {(["default", "sm"] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <Switch id={`switch-${size}`} size={size} defaultChecked />
          <Label htmlFor={`switch-${size}`}>{size === "sm" ? "Small" : "Default"}</Label>
        </div>
      ))}
    </div>
  );
}
