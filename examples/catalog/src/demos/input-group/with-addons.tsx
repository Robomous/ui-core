import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@robomous/ui-core";
import { SearchIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** An icon at `inline-start`, the control, and a button at `inline-end`; Enter submits as well as the button. */
export default function WithAddons() {
  const [submitted, setSubmitted] = useState("");

  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get("query") ?? ""));
      }}
    >
      <Field>
        <FieldLabel htmlFor="ig-query">Search</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            id="ig-query"
            name="query"
            placeholder="Search"
            aria-describedby="ig-query-hint"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit">Search</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription id="ig-query-hint" role="status">
          {submitted ? `Submitted “${submitted}”.` : "Press Enter or the button to submit."}
        </FieldDescription>
      </Field>
    </form>
  );
}
