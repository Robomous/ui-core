import { useState } from "react";
import { Button, Field, FieldLabel, Textarea } from "@robomous/ui-core";

/** Empty, it is a `min-h-16` box with a placeholder; the action stays off until there is text. */
export default function Default() {
  const [note, setNote] = useState("");

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field>
        <FieldLabel htmlFor="ta-note">Note</FieldLabel>
        <Textarea
          id="ta-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Add a note."
        />
      </Field>
      <Button disabled={note.trim() === ""} className="self-end">
        Add note
      </Button>
    </div>
  );
}
