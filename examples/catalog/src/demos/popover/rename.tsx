import {
  Button,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  toast,
} from "@robomous/ui-core";
import { useState } from "react";

/** There is no PopoverClose, so own `open`: Save and Cancel close it, and so does a click away. */
export default function Rename() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Untitled");
  const [draft, setDraft] = useState(saved);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(saved);
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline">Rename</Button>
      </PopoverTrigger>
      <PopoverContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(draft.trim());
            setOpen(false);
            toast.success(`Renamed to ${draft.trim()}`);
          }}
        >
          <PopoverHeader>
            <PopoverTitle>Rename item</PopoverTitle>
            <PopoverDescription>Choose a new name.</PopoverDescription>
          </PopoverHeader>
          <Input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Name"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              Save
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
