import { ErrorMessage } from "@robomous/ui-core";

/** `error` takes a message with a follow-up link: what happened, then the way out. */
export default function WithErrorProperty() {
  return (
    <ErrorMessage
      error={{
        message: "Couldn't connect to the server.",
        action: "View status",
        link: "https://example.com/status",
      }}
    />
  );
}
