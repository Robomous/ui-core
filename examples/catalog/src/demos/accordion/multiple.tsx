import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Checkbox,
  Label,
} from "@robomous/ui-core";

const options = ["Option 1", "Option 2", "Option 3"];

/** `type="multiple"`: every region opens independently, and a disabled item stays shut. */
export default function Multiple() {
  return (
    <Accordion type="multiple" defaultValue={["item-1", "item-2"]} className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>Section 1</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-2">
          {options.map((option, index) => (
            <div key={option} className="flex items-center gap-2">
              <Checkbox id={`accordion-one-${index}`} defaultChecked={index === 0} />
              <Label htmlFor={`accordion-one-${index}`}>{option}</Label>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Section 2</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-2">
          {options.map((option, index) => (
            <div key={option} className="flex items-center gap-2">
              <Checkbox id={`accordion-two-${index}`} />
              <Label htmlFor={`accordion-two-${index}`}>{option}</Label>
            </div>
          ))}
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3" disabled>
        <AccordionTrigger>Section 3 (disabled)</AccordionTrigger>
        <AccordionContent>Content for the third section.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
