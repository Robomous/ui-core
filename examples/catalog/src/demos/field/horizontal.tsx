import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Input,
  Switch,
} from "@robomous/ui-core";

/** `orientation="horizontal"` lines the label up beside the control; `FieldContent` keeps a description aligned with the first line. */
export default function Horizontal() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field orientation="horizontal">
        <FieldLabel htmlFor="f-quantity">Quantity</FieldLabel>
        <Input id="f-quantity" type="number" defaultValue={2} className="max-w-20 tabular-nums" />
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="f-terms" defaultChecked aria-describedby="f-terms-hint" />
        <FieldContent>
          <FieldLabel htmlFor="f-terms">Accept the terms</FieldLabel>
          <FieldDescription id="f-terms-hint">You can change this later.</FieldDescription>
        </FieldContent>
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="f-notify">Notifications</FieldLabel>
          <FieldDescription id="f-notify-hint">Get an email for each update.</FieldDescription>
        </FieldContent>
        <Switch id="f-notify" aria-describedby="f-notify-hint" />
      </Field>
    </FieldGroup>
  );
}
