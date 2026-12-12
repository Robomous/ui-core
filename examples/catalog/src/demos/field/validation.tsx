import { useState } from "react";
import { Field, FieldError, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** The message row opens and folds, and the fields below slide with it. Email renders `FieldError` always, so it opens and folds; Username renders it only while invalid, so it opens and then leaves at once. */
export default function Validation() {
  const [email, setEmail] = useState("alex@example.com");
  const [username, setUsername] = useState("alex");

  const emailError = email.includes("@") ? [] : [{ message: "Enter a full address." }];
  const usernameError = username.length >= 3 ? "" : "Use at least 3 characters.";

  return (
    <FieldGroup className="w-full max-w-sm">
      <Field data-invalid={emailError.length > 0}>
        <FieldLabel htmlFor="fv-email">Email</FieldLabel>
        <Input
          id="fv-email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError.length > 0}
          aria-describedby="fv-email-error"
        />
        <FieldError id="fv-email-error" errors={emailError} />
      </Field>
      <Field data-invalid={!!usernameError}>
        <FieldLabel htmlFor="fv-username">Username</FieldLabel>
        <Input
          id="fv-username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          aria-invalid={!!usernameError}
          aria-describedby={usernameError ? "fv-username-error" : undefined}
        />
        {usernameError && <FieldError id="fv-username-error">{usernameError}</FieldError>}
      </Field>
      <Field>
        <FieldLabel htmlFor="fv-nickname">Nickname</FieldLabel>
        <Input id="fv-nickname" />
      </Field>
    </FieldGroup>
  );
}
