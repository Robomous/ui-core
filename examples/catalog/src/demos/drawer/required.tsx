import {
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";
import { useState } from "react";

/** `dismissible={false}` turns off dragging, Escape and outside clicks; own `open` and close it from the buttons. */
export default function Required() {
  const [open, setOpen] = useState(false);

  return (
    <Drawer dismissible={false} open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline">Required choice</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col">
          <DrawerHeader>
            <DrawerTitle>Choose how to continue</DrawerTitle>
            <DrawerDescription>
              Dragging, Escape and outside clicks do nothing; pick an option.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <Button onClick={() => setOpen(false)}>Continue</Button>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Go back
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
