import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@robomous/ui-core";

const items = Array.from({ length: 40 }, (_, index) => `Item ${index + 1}`);

/** The panel is a full-height flex column, so a `flex-1 overflow-y-auto` body scrolls between a fixed header and footer. */
export default function Scrolling() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Long content</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Items</SheetTitle>
          <SheetDescription>The header and footer stay put.</SheetDescription>
        </SheetHeader>
        <ul className="flex-1 overflow-y-auto border-t px-6 py-2">
          {items.map((item) => (
            <li key={item} className="border-b border-dashed py-2 last:border-b-0">
              {item}
            </li>
          ))}
        </ul>
        <SheetFooter className="flex-row justify-end border-t">
          <SheetClose asChild>
            <Button>Done</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
