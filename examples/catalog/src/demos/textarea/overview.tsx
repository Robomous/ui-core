import { Field, FieldLabel, Textarea } from "@robomous/ui-core";

/** A labelled multi-line field with a placeholder. */
export default function Overview() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="ta-ov-message">Message</FieldLabel>
      <Textarea id="ta-ov-message" placeholder="Write your message here." />
    </Field>
  );
}
