import { Input, Label } from "@robomous/ui-core";

/** `htmlFor` matches the control's `id`: clicking the label focuses the input, and a screen reader announces the name. */
export default function Default() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="lb-name">Full name</Label>
      <Input id="lb-name" placeholder="Alex Morgan" autoComplete="off" />
    </div>
  );
}
