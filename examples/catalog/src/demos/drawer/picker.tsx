import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@robomous/ui-core";
import { CheckIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

const options = ["Option 1", "Option 2", "Option 3"];

/** On a phone a picker belongs at the thumb: each row is a DrawerClose, so choosing also dismisses. */
export default function Picker() {
  const [selected, setSelected] = useState(options[0]);

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">{selected}</Button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-sm flex-col pb-4">
          <DrawerHeader>
            <DrawerTitle>Choose an option</DrawerTitle>
            <DrawerDescription>Choosing a row closes the drawer.</DrawerDescription>
          </DrawerHeader>
          <ul className="flex flex-col gap-1 px-2">
            {options.map((option) => (
              <li key={option}>
                <DrawerClose asChild>
                  <button
                    type="button"
                    onClick={() => setSelected(option)}
                    aria-current={option === selected ? "true" : undefined}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left outline-none hover:bg-muted focus-visible:focus-ring aria-[current=true]:bg-muted/60"
                  >
                    {option}
                    {option === selected && <CheckIcon className="size-4" />}
                  </button>
                </DrawerClose>
              </li>
            ))}
          </ul>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
