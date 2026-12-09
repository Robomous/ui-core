import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SearchInput,
} from "@robomous/ui-core";
import { useState } from "react";

const items = ["Option 1", "Option 2", "Option 3", "Option 4"];

/** A search in the page and another in a dialog, both on ⌘K; Escape clears typed text first, then closes the dialog. */
export default function InDialog() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const shown = items.filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput shortcut aria-label="Search page" placeholder="Search page…" />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="self-start">
            Open dialog
          </Button>
        </DialogTrigger>
        <DialogContent
          // Escape clears typed text first; only on an empty field does it close the dialog.
          onEscapeKeyDown={(event) => {
            if (event.target instanceof HTMLInputElement && event.target.value) {
              event.preventDefault();
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>Search dialog</DialogTitle>
            <DialogDescription>Filter the options below.</DialogDescription>
          </DialogHeader>
          <SearchInput
            shortcut
            value={query}
            onValueChange={setQuery}
            aria-label="Search items"
            placeholder="Search items…"
          />
          <ul className="flex flex-col gap-1">
            {shown.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {shown.length === 0 && <li className="text-muted-foreground">No items match.</li>}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
