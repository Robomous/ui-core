import { Input, Label } from "@robomous/ui-core";

/** The label is a flex row with a gap, so a marker or a hint is one more child. Mark the exception. */
export default function Required() {
  return (
    <div className="grid w-full max-w-xl gap-6 sm:grid-cols-2">
      <div className="flex flex-col gap-4">
        <p className="font-medium text-muted-foreground">Mostly optional: mark required</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-name">
            Name
            <span aria-hidden className="text-destructive">
              *
            </span>
          </Label>
          <Input id="lb-req-name" placeholder="Alex Morgan" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-note">Note</Label>
          <Input id="lb-req-note" placeholder="Add a note" />
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <p className="font-medium text-muted-foreground">Mostly required: mark optional</p>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-email">Email</Label>
          <Input id="lb-req-email" type="email" placeholder="alex@example.com" required />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="lb-req-phone">
            Phone
            <span className="font-normal text-muted-foreground">Optional</span>
          </Label>
          <Input id="lb-req-phone" type="tel" placeholder="+1 555 0142" />
        </div>
      </div>
    </div>
  );
}
