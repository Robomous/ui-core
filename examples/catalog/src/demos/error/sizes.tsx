import { ErrorMessage } from "@robomous/ui-core";

/** Three sizes, to sit beside the text around it: a table cell, a field, a panel. */
export default function Sizes() {
  return (
    <div className="flex flex-col gap-4">
      <ErrorMessage size="sm">Small error message.</ErrorMessage>
      <ErrorMessage>Default error message.</ErrorMessage>
      <ErrorMessage size="lg">Large error message.</ErrorMessage>
    </div>
  );
}
