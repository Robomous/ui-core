import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
} from "@robomous/ui-core";

/** An invalid input turns the whole group's border destructive; a disabled one fades its fill and border. The message stays in FieldError. */
export default function InputStates() {
  return (
    <FieldGroup className="w-full max-w-md">
      <Field data-invalid>
        <FieldLabel htmlFor="bg-webhook">Alert webhook</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText asChild>
            <label htmlFor="bg-webhook">https://</label>
          </ButtonGroupText>
          <Input
            id="bg-webhook"
            defaultValue="hooks.example.com/amr"
            aria-invalid
            aria-describedby="bg-webhook-error"
          />
          <Button variant="outline">Verify</Button>
        </ButtonGroup>
        <FieldError id="bg-webhook-error">The endpoint answered 404. Check the path.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="bg-dock">Dock address</FieldLabel>
        <ButtonGroup className="w-full">
          <ButtonGroupText asChild>
            <label htmlFor="bg-dock">https://</label>
          </ButtonGroupText>
          <Input id="bg-dock" defaultValue="dock-2.local" disabled />
          <Button variant="outline" disabled>
            Verify
          </Button>
        </ButtonGroup>
      </Field>
    </FieldGroup>
  );
}
