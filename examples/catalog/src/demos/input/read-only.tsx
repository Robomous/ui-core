import {
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupCopyButton,
  InputGroupInput,
} from "@robomous/ui-core";

const accountId = "acct-4821-0937";

/**
 * `readOnly` stays focusable and selectable; `disabled` cannot be. The copy button ends the field,
 * so the reader does not have to select the value first.
 */
export default function ReadOnly() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="in-read-only">Account ID</FieldLabel>
      <InputGroup>
        <InputGroupInput id="in-read-only" readOnly value={accountId} />
        <InputGroupAddon align="inline-end">
          <InputGroupCopyButton value={accountId} copyLabel="Copy account ID" />
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
