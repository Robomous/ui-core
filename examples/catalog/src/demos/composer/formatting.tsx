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

const NOTE = `AMR-07 stopped in aisle A-14 at 03:12 with error **E-LIDAR-04**.
- Remote restart had no effect
- Battery at 64%`;

/** With the toggle pressed, five Markdown tools sit beside it; each formats the selection. */
export default function Formatting() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel htmlFor="composer-formatting">Incident note</FieldLabel>
      <Composer maxLength={280} defaultValue={NOTE} defaultFormatting>
        <ComposerTextarea id="composer-formatting" />
        <ComposerFooter>
          <ComposerFormatting />
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
    </Field>
  );
}
