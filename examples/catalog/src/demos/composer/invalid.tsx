import { useState } from "react";
import {
  Composer,
  ComposerCount,
  ComposerFooter,
  ComposerSubmit,
  ComposerTextarea,
  Field,
  FieldError,
  FieldLabel,
} from "@robomous/ui-core";

const MIN = 20;

/**
 * Validation is the call site's: `onSubmit` returns `false` to keep the text, and the textarea
 * carries `aria-invalid` and `aria-describedby` for the error, beside the count's own description.
 */
export default function Invalid() {
  const [error, setError] = useState<string | null>(null);

  return (
    <Field className="w-full max-w-md" data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor="composer-invalid">Incident note</FieldLabel>
      <Composer
        maxLength={280}
        defaultValue="Stopped."
        onValueChange={() => setError(null)}
        onSubmit={(text) => {
          if (text.trim().length < MIN) {
            setError(`Write at least ${MIN} characters.`);
            return false;
          }
          setError(null);
        }}
      >
        <ComposerTextarea
          id="composer-invalid"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "composer-invalid-error" : undefined}
        />
        <ComposerFooter>
          <ComposerCount />
          <ComposerSubmit>Post note</ComposerSubmit>
        </ComposerFooter>
      </Composer>
      {error ? <FieldError id="composer-invalid-error">{error}</FieldError> : null}
    </Field>
  );
}
