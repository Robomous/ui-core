import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";

/** A prefix and a suffix that are not part of the value are segments of their own, set off by a divider and a tint. */
export default function Overview() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-subdomain">Subdomain</FieldLabel>
      <InputGroup size="lg">
        <InputGroupAddon variant="segment">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id="ig-subdomain"
          defaultValue="almacen-norte"
          spellCheck={false}
          aria-describedby="ig-subdomain-hint"
        />
        <InputGroupAddon align="inline-end" variant="segment">
          <InputGroupText>.robomous.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription id="ig-subdomain-hint">
        Lowercase letters, numbers and hyphens.
      </FieldDescription>
    </Field>
  );
}
