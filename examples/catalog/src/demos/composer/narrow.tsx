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

const WIDTHS = [
  { id: "composer-narrow-340", label: "340px: formatting in a menu", width: 340 },
  { id: "composer-narrow-280", label: "280px: send keeps only its icon", width: 280 },
];

/** The footer folds by the composer's own width, never by the window's, and never wraps. */
export default function Narrow() {
  return (
    <div className="flex w-full flex-col gap-6">
      {WIDTHS.map(({ id, label, width }) => (
        <Field key={id} className="max-w-full" style={{ width }}>
          <FieldLabel htmlFor={id}>{label}</FieldLabel>
          <Composer maxLength={280} defaultValue="Robot back in service at 04:05.">
            <ComposerTextarea id={id} />
            <ComposerFooter>
              <ComposerFormatting />
              <ComposerCount />
              <ComposerSubmit>Post note</ComposerSubmit>
            </ComposerFooter>
          </Composer>
        </Field>
      ))}
    </div>
  );
}
