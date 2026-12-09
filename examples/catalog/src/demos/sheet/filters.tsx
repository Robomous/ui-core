import {
  Button,
  Checkbox,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

/** Header and footer frame the panel; the body between them is free-form, and Apply closes it. */
export default function Filters() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Filters</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
          <SheetDescription>Narrow the results shown.</SheetDescription>
        </SheetHeader>
        <FieldGroup className="px-6">
          <Field>
            <FieldLabel htmlFor="sheet-filters-keyword">Keyword</FieldLabel>
            <Input id="sheet-filters-keyword" />
          </Field>
          <Field orientation="horizontal">
            <Checkbox id="sheet-filters-archived" />
            <FieldLabel htmlFor="sheet-filters-archived" className="font-normal">
              Include archived
            </FieldLabel>
          </Field>
        </FieldGroup>
        <SheetFooter className="flex-row justify-end border-t">
          <Button variant="outline">Reset</Button>
          <SheetClose asChild>
            <Button>Apply</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
