import { ErrorMessage } from "@robomous/ui-core";

/** `label` adds a visible lead-in, for a page with more than one error on it. */
export default function CustomLabel() {
  return (
    <div className="flex flex-col gap-3">
      <ErrorMessage label="Email">This address is already in use.</ErrorMessage>
      <ErrorMessage label="Password">Use at least 8 characters.</ErrorMessage>
    </div>
  );
}
