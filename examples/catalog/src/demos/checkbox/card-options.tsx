import {
  Checkbox,
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@robomous/ui-core";

const OPTIONS = [
  { id: "one", title: "Option 1", hint: "A short sentence about this option." },
  { id: "two", title: "Option 2", hint: "A short sentence about this option." },
  { id: "three", title: "Option 3", hint: "A short sentence about this option." },
];

/** A `Field` inside a `FieldLabel` makes the whole card the hit area; the checked card tints. */
export default function CardOptions() {
  return (
    <FieldGroup className="w-full max-w-sm">
      {OPTIONS.map((item) => (
        <FieldLabel key={item.id} htmlFor={`aug-${item.id}`}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{item.title}</FieldTitle>
              <FieldDescription>{item.hint}</FieldDescription>
            </FieldContent>
            <Checkbox id={`aug-${item.id}`} defaultChecked={item.id !== "one"} />
          </Field>
        </FieldLabel>
      ))}
    </FieldGroup>
  );
}
