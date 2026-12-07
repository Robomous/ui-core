import { Button } from "@robomous/ui-core";
import { SettingsIcon } from "@robomous/ui-core/icons";

/** Square sizes for a bare icon, each as tall as its text sibling. The label moves to `aria-label`. */
export default function Icon() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" size="icon-xs" aria-label="Settings, extra small">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon-sm" aria-label="Settings, small">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Settings">
        <SettingsIcon />
      </Button>
      <Button variant="outline" size="icon-lg" aria-label="Settings, large">
        <SettingsIcon />
      </Button>
    </div>
  );
}
