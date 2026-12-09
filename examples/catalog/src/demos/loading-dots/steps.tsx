import { LoadingDots } from "@robomous/ui-core";
import { CircleCheckIcon, CircleDotIcon, CircleIcon } from "@robomous/ui-core/icons";

const steps = [
  { label: "Step 1", state: "done" },
  { label: "Step 2", state: "active" },
  { label: "Step 3", state: "pending" },
] as const;

const icons = {
  done: <CircleCheckIcon className="size-3.5 text-success" aria-hidden />,
  active: <CircleDotIcon className="size-3.5 text-foreground" aria-hidden />,
  pending: <CircleIcon className="size-3.5 text-muted-foreground/60" aria-hidden />,
};

/** In a sequence, only the step in flight gets the dots, so the eye finds it at once. */
export default function Steps() {
  return (
    <ol className="flex flex-col gap-2.5">
      {steps.map(({ label, state }) => (
        <li key={label} className="flex items-center gap-2.5">
          {icons[state]}
          {state === "active" ? (
            <LoadingDots>{label}</LoadingDots>
          ) : (
            <span className={state === "pending" ? "text-muted-foreground" : undefined}>
              {label}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
