import { Button, Field, FieldLabel, Switch } from "@robomous/ui-core";
import { useState } from "react";

/** Inside a `<form>` a switch posts its `value` (default `on`) under its `name` when it is on. */
export default function InForm() {
  const [posted, setPosted] = useState<string | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setPosted(`newsletter = ${data.get("newsletter") ?? "(not sent)"}`);
      }}
    >
      <Field orientation="horizontal">
        <FieldLabel htmlFor="newsletter">Subscribe to the newsletter</FieldLabel>
        <Switch id="newsletter" name="newsletter" />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        {posted && <span className="font-mono text-muted-foreground">{posted}</span>}
      </div>
    </form>
  );
}
