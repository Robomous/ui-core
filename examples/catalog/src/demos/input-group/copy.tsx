import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupCopyButton,
  InputGroupInput,
} from "@robomous/ui-core";

const link = "https://example.com/share/4821";

/** A read-only value with its action attached: the button flips to a check once the text is copied. */
export default function Copy() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="ig-link">Share link</FieldLabel>
      <InputGroup>
        <InputGroupInput id="ig-link" readOnly value={link} />
        <InputGroupAddon align="inline-end">
          <InputGroupCopyButton value={link} copyLabel="Copy share link" />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
