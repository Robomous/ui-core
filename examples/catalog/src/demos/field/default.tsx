import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** Label, control and description: the call site writes `htmlFor`, `id` and `aria-describedby` itself. */
export default function Default() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="f-username">Username</FieldLabel>
      <Input
        id="f-username"
        placeholder="alex-morgan"
        autoComplete="off"
        aria-describedby="f-username-hint"
      />
      <FieldDescription id="f-username-hint">Letters, numbers and hyphens.</FieldDescription>
    </Field>
  );
}
