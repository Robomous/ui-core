import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** An input with text and a button: one outlined piece, split by 1px lines, its prefix and suffix in `muted-foreground`. */
export default function TextInput() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field>
        <FieldLabel htmlFor="url-address">Address</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText asChild>
            <label htmlFor="url-address">https://</label>
          </ButtonGroupText>
          <Input id="url-address" defaultValue="example.com" />
          <Button variant="outline">Check</Button>
        </ButtonGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="url-site">Site</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText>https://</ButtonGroupText>
          <Input id="url-site" defaultValue="acme" />
          <ButtonGroupText>.example.com</ButtonGroupText>
        </ButtonGroup>
      </Field>
    </FieldGroup>
  );
}
