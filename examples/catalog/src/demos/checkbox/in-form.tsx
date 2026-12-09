import { Button, Checkbox, Field, FieldGroup, FieldLabel } from "@robomous/ui-core";
import { useState } from "react";

const OPTIONS = ["Option 1", "Option 2", "Option 3"];

/** Inside a `<form>` each checked box posts its `name` and `value`, as a native checkbox does. */
export default function InForm() {
  const [submitted, setSubmitted] = useState<string[] | null>(null);

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll("options") as string[]);
      }}
    >
      <FieldGroup className="gap-3">
        {OPTIONS.map((name, index) => (
          <Field key={name} orientation="horizontal">
            <Checkbox
              id={`option-${index}`}
              name="options"
              value={name}
              defaultChecked={index === 0}
            />
            <FieldLabel htmlFor={`option-${index}`}>{name}</FieldLabel>
          </Field>
        ))}
      </FieldGroup>
      <div className="flex items-center gap-3">
        <Button type="submit">Submit</Button>
        {submitted && (
          <span className="min-w-0 truncate font-mono text-muted-foreground">
            options = [{submitted.join(", ")}]
          </span>
        )}
      </div>
    </form>
  );
}
