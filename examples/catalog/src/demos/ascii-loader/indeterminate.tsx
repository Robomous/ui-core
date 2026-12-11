import { AsciiLoader } from "@robomous/ui-core";

/** A bar with no `value` sweeps a `<=>` along its track: work that will end, at a pace nobody knows. */
export default function Indeterminate() {
  return (
    <AsciiLoader variant="bar" className="text-xs">
      Waiting for AMR-07
    </AsciiLoader>
  );
}
