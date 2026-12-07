import { Toggle } from "@robomous/ui-core";

/** Three heights, matched to the buttons and inputs that sit beside a Toggle. */
export default function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle variant="outline" size="sm">
        Small
      </Toggle>
      <Toggle variant="outline">Default</Toggle>
      <Toggle variant="outline" size="lg">
        Large
      </Toggle>
    </div>
  );
}
