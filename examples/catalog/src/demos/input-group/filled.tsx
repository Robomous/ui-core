import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";

/** `variant="filled"` is the opt-in compound field: a `muted` fill held by a 1px line, with a segment and a ghost button as inset pills, and a destructive line when invalid. */
export default function Filled() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-filled-search">Search</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput id="ig-filled-search" placeholder="Search frames" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>Go</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-filled-site">Site</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-filled-site" defaultValue="almacen-norte" />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>.robomous.app</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="ig-filled-invalid">Host</FieldLabel>
        <InputGroup variant="filled">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="ig-filled-invalid"
            defaultValue="almacen norte"
            aria-invalid
            aria-describedby="ig-filled-invalid-error"
          />
        </InputGroup>
        <FieldError id="ig-filled-invalid-error">A host name has no spaces.</FieldError>
      </Field>
    </FieldGroup>
  );
}
