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

/** `variant="outline"` is the bordered box of `Input`: a hairline on a faint tint, flat addons, a divider before a segment, a destructive border when invalid. */
export default function Outline() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="ig-outline-search">Search</FieldLabel>
        <InputGroup variant="outline">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput id="ig-outline-search" placeholder="Search frames" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton>Go</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field>
        <FieldLabel htmlFor="ig-outline-site">Site</FieldLabel>
        <InputGroup variant="outline">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-outline-site" defaultValue="almacen-norte" />
          <InputGroupAddon align="inline-end" variant="segment">
            <InputGroupText>.robomous.app</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="ig-outline-invalid">Host</FieldLabel>
        <InputGroup variant="outline">
          <InputGroupAddon variant="segment">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            id="ig-outline-invalid"
            defaultValue="almacen norte"
            aria-invalid
            aria-describedby="ig-outline-invalid-error"
          />
        </InputGroup>
        <FieldError id="ig-outline-invalid-error">A host name has no spaces.</FieldError>
      </Field>
    </FieldGroup>
  );
}
