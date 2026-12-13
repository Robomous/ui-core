import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerFormatting,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldLabel,
} from "@robomous/ui-core";

/** A textarea, the "Aa" formatting toggle, the count that is always there, and send. */
export default function Overview() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="composer-overview">Incident note</FieldLabel>
      <Composer maxLength={280}>
        <ComposerTextarea
          id="composer-overview"
          placeholder="What happened, where, and what was done."
        />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
