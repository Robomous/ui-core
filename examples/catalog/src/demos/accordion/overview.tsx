import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Label,
  Switch,
} from "@robomous/ui-core";

/** Sections are headings, one is open, and the open one can hold real controls. */
export default function Overview() {
  return (
    <Accordion type="single" collapsible defaultValue="item-3" className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>Section 3</AccordionTrigger>
        <AccordionContent>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-option-1">Option 1</Label>
              <Switch id="accordion-option-1" size="sm" defaultChecked />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="accordion-option-2">Option 2</Label>
              <Switch id="accordion-option-2" size="sm" />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
