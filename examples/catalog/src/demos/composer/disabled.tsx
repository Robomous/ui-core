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

/** `disabled` on the composer reaches the textarea and every control in the footer. */
export default function Disabled() {
  return (
    <Field className="w-full max-w-md" data-disabled>
      <FieldLabel htmlFor="composer-disabled">Incident note</FieldLabel>
      <Composer maxLength={280} defaultValue="The incident is closed." disabled>
        <ComposerTextarea id="composer-disabled" />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
