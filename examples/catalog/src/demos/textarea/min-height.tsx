import { Field, FieldDescription, FieldLabel, Textarea } from "@robomous/ui-core";

/** The `min-h-16` floor is a default: raise it with `className` when the answer is a paragraph. */
export default function MinHeight() {
  return (
    <div className="grid w-full max-w-xl items-start gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="ta-short">Default</FieldLabel>
        <Textarea id="ta-short" placeholder="Write here." aria-describedby="ta-short-hint" />
        <FieldDescription id="ta-short-hint" className="font-mono">
          min-h-16 (default)
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="ta-tall">Taller</FieldLabel>
        <Textarea
          id="ta-tall"
          className="min-h-32"
          placeholder="Write here."
          aria-describedby="ta-tall-hint"
        />
        <FieldDescription id="ta-tall-hint" className="font-mono">
          min-h-32
        </FieldDescription>
      </Field>
    </div>
  );
}
