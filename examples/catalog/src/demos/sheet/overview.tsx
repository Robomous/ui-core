import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@robomous/ui-core";
import { useState } from "react";

const people = ["Alex Morgan", "Sam Rivera", "Jordan Lee"];

/** One sheet serves every row: `open` is owned, and the row that was chosen sets the title. */
export default function Overview() {
  const [open, setOpen] = useState(false);
  const [person, setPerson] = useState(people[0]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {people.map((name) => (
          <Button
            key={name}
            variant="outline"
            onClick={() => {
              setPerson(name);
              setOpen(true);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{person}</SheetTitle>
            <SheetDescription>Details for the row you chose.</SheetDescription>
          </SheetHeader>
          <SheetFooter className="flex-row justify-end border-t">
            <SheetClose asChild>
              <Button variant="outline">Close</Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
