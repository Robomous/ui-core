import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldLabel,
  Textarea,
} from "@robomous/ui-core";

/** The default direction: a drag handle sits above the content, and any DrawerClose dismisses it. */
export default function Bottom() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Report</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Report a problem</DrawerTitle>
            <DrawerDescription>Tell us what went wrong.</DrawerDescription>
          </DrawerHeader>
          <Field className="px-4">
            <FieldLabel htmlFor="drawer-bottom-notes">What happened</FieldLabel>
            <Textarea id="drawer-bottom-notes" />
          </Field>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button>Send report</Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
