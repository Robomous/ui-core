import { Button, Spinner } from "@robomous/ui-core";

/** A loading button is disabled, says what is happening and puts a `Spinner` in the icon slot. */
export default function Loading() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button disabled>
        <Spinner data-icon="inline-start" />
        Saving…
      </Button>
      <Button variant="outline" disabled>
        <Spinner data-icon="inline-start" />
        Loading…
      </Button>
      <Button variant="secondary" disabled>
        <Spinner data-icon="inline-start" />
        Please wait
      </Button>
    </div>
  );
}
