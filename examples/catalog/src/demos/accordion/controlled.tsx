import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from "@robomous/ui-core";
import { useState } from "react";

const values = ["item-1", "item-2", "item-3"];

/** Controlled with `value` and `onValueChange`, so buttons outside the accordion can open or close every section. */
export default function Controlled() {
  const [open, setOpen] = useState<string[]>(["item-1"]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={open.length === values.length}
          onClick={() => setOpen(values)}
        >
          Expand all
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={open.length === 0}
          onClick={() => setOpen([])}
        >
          Collapse all
        </Button>
      </div>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        {values.map((value, index) => (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger>Section {index + 1}</AccordionTrigger>
            <AccordionContent>Content for section {index + 1}.</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
