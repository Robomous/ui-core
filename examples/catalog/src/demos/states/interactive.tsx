import { Button, Checkbox, Input, Switch } from "@robomous/ui-core";

// The ring each component draws on `:focus-visible`, applied by hand so the
// second row can show it without a keyboard. The row is `inert`: a specimen,
// out of the tab order and away from the pointer.
const ring = "border-ring focus-ring";
// Checkbox and Switch draw their box or track inside a 24px button, so the ring goes on that part.
const checkboxRing = "*:data-[slot=checkbox-box]:border-ring *:data-[slot=checkbox-box]:focus-ring";
const switchRing = "*:data-[slot=switch-track]:border-ring *:data-[slot=switch-track]:focus-ring";

/** The top row is live: hover it, press it, tab through it. The bottom row holds the focus ring still, so it can be seen without a keyboard. */
export default function Interactive() {
  return (
    <div className="grid w-full max-w-xl grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-[7rem_1fr] sm:items-center">
      <span className="font-mono text-[0.625rem] text-muted-foreground">live</span>
      <div className="flex flex-wrap items-center gap-3">
        <Button>Save</Button>
        <Button variant="outline">Cancel</Button>
        <Input className="w-32" placeholder="Name" aria-label="Name" />
        <Checkbox aria-label="Remember me" defaultChecked />
        <Switch aria-label="Notifications" />
      </div>
      <span className="mt-3 font-mono text-[0.625rem] text-muted-foreground sm:mt-0">
        focus-visible
      </span>
      <div inert className="flex flex-wrap items-center gap-3">
        <Button className={ring}>Save</Button>
        <Button variant="outline" className={ring}>
          Cancel
        </Button>
        <Input className={`w-32 ${ring}`} placeholder="Name" aria-label="Name" />
        <Checkbox className={checkboxRing} aria-label="Remember me" defaultChecked />
        <Switch className={switchRing} aria-label="Notifications" />
      </div>
    </div>
  );
}
