import { Field, FieldLabel, Input } from "@robomous/ui-core";

/** A labelled input with a placeholder. */
export default function Overview() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-ov-name">Full name</FieldLabel>
      <Input id="in-ov-name" placeholder="Alex Morgan" autoComplete="off" />
    </Field>
  );
}
