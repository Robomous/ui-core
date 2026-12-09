import { ErrorMessage } from "@robomous/ui-core";

/** Say what failed, in place, and what to do about it. */
export default function Overview() {
  return (
    <ErrorMessage>Couldn't save your changes. Check your connection and try again.</ErrorMessage>
  );
}
