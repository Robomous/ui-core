import { Field, FieldGroup, FieldLabel, Input } from "@robomous/ui-core";

/** `orientation="responsive"` stacks while its FieldGroup is narrow and goes side by side once the group itself is wide enough. */
export default function Responsive() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Narrow group, 14rem: stacked</p>
        <FieldGroup className="w-56">
          <Field orientation="responsive">
            <FieldLabel htmlFor="f-narrow">Name</FieldLabel>
            <Input id="f-narrow" placeholder="Alex Morgan" />
          </Field>
        </FieldGroup>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Wide group: side by side</p>
        <FieldGroup>
          <Field orientation="responsive">
            <FieldLabel htmlFor="f-wide">Name</FieldLabel>
            <Input id="f-wide" placeholder="Alex Morgan" />
          </Field>
        </FieldGroup>
      </div>
    </div>
  );
}
