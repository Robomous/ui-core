import { Separator } from "@robomous/ui-core";

/** `decorative={false}` exposes the rule as `role="separator"`: use it when it is the only thing marking the boundary. */
export default function Semantic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <span>Section 1</span>
      <Separator decorative={false} aria-label="Between sections" />
      <span>Section 2</span>
    </div>
  );
}
