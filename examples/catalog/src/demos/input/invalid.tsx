import { useState } from "react";
import { Field, FieldError, FieldLabel, Input } from "@robomous/ui-core";

/** `aria-invalid` styles the invalid state, the error is tied back with `aria-describedby`, and both clear once the value is valid. */
export default function Invalid() {
  const [url, setUrl] = useState("http://example.com");
  const invalid = url !== "" && !url.startsWith("https://");

  return (
    <Field data-invalid={invalid} className="w-full max-w-sm">
      <FieldLabel htmlFor="in-url">Website</FieldLabel>
      <Input
        id="in-url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? "in-url-error" : undefined}
      />
      {invalid && <FieldError id="in-url-error">The address must start with https://.</FieldError>}
    </Field>
  );
}
