import { AsciiLoader } from "@robomous/ui-core";
import { CircleCheckIcon, CircleIcon } from "@robomous/ui-core/icons";

const steps = [
  { label: "Build image", state: "done" },
  { label: "Run tests", state: "active" },
  { label: "Roll out to zone C", state: "pending" },
] as const;

/** In a sequence, only the step in flight gets a loader, so the eye finds it at once. */
export default function Steps() {
  return (
    <ol className="flex flex-col gap-2.5 text-xs">
      {steps.map(({ label, state }) => (
        <li key={label} className="flex items-center gap-2.5">
          {state === "active" ? (
            <AsciiLoader>{label}</AsciiLoader>
          ) : (
            <>
              {state === "done" ? (
                <CircleCheckIcon className="size-3.5 text-success" aria-hidden />
              ) : (
                <CircleIcon className="size-3.5 text-muted-foreground" aria-hidden />
              )}
              <span className={state === "pending" ? "text-muted-foreground" : undefined}>
                {label}
              </span>
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
