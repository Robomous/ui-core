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

const sites = ["Monterrey DC-2", "Guadalajara DC-1", "Laredo Cross-dock", "Tijuana Hub"];

/** A search in the page and another in a dialog, both on ⌘K. While the dialog is open its field owns the key; Escape clears typed text first, then closes the dialog. */
export default function InDialog() {
  const [query, setQuery] = useState("");
  const [site, setSite] = useState("");
  const [open, setOpen] = useState(false);
  const shown = sites.filter((name) => name.toLowerCase().includes(site.trim().toLowerCase()));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SearchInput
        shortcut
        value={query}
        onValueChange={setQuery}
        aria-label="Search robots"
        placeholder="Search robots…"
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="self-start">
            Choose a site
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
            <DialogTitle>Choose a site</DialogTitle>
            <DialogDescription>Robots are assigned to one site at a time.</DialogDescription>
          </DialogHeader>
          <SearchInput
            shortcut
            value={site}
            onValueChange={setSite}
            aria-label="Search sites"
            placeholder="Search sites…"
          />
          <ul className="flex flex-col divide-y rounded-lg border">
            {shown.map((name) => (
              <li key={name} className="px-3 py-2">
                {name}
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-3 py-6 text-center text-muted-foreground">No sites match.</li>
            )}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
