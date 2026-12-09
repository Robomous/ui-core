import { Field, FieldDescription, FieldLabel, Input } from "@robomous/ui-core";

/** The native `type` decides the on-screen keyboard, the built-in validation and the autofill. */
export default function Types() {
  return (
    <div className="grid w-full max-w-xl gap-x-6 gap-y-5 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="in-ty-email">Email</FieldLabel>
        <Input
          id="in-ty-email"
          type="email"
          autoComplete="email"
          placeholder="alex@example.com"
          aria-describedby="in-ty-email-type"
        />
        <FieldDescription id="in-ty-email-type" className="font-mono">
          type="email"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-url">Website</FieldLabel>
        <Input
          id="in-ty-url"
          type="url"
          placeholder="https://example.com"
          aria-describedby="in-ty-url-type"
        />
        <FieldDescription id="in-ty-url-type" className="font-mono">
          type="url"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-number">Quantity</FieldLabel>
        <Input
          id="in-ty-number"
          type="number"
          inputMode="decimal"
          min={0}
          max={10}
          step={0.5}
          defaultValue={1}
          className="tabular-nums"
          aria-describedby="in-ty-number-type"
        />
        <FieldDescription id="in-ty-number-type" className="font-mono">
          type="number"
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="in-ty-pass">Password</FieldLabel>
        <Input
          id="in-ty-pass"
          type="password"
          autoComplete="new-password"
          defaultValue="correct-horse"
          aria-describedby="in-ty-pass-type"
        />
        <FieldDescription id="in-ty-pass-type" className="font-mono">
          type="password"
        </FieldDescription>
      </Field>
    </div>
  );
}
