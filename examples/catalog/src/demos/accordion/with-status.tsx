import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
} from "@robomous/ui-core";

/** Wrap the label and a Badge in one element so the chevron stays at the edge. */
export default function WithStatus() {
  return (
    <Accordion type="single" collapsible defaultValue="item-2" className="w-full max-w-md">
      <AccordionItem value="item-1">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 1<Badge variant="success">Passed</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the first section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 2<Badge variant="warning">Warning</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the second section.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-3">
        <AccordionTrigger>
          <span className="flex flex-1 items-center gap-2">
            Section 3<Badge variant="destructive">Failed</Badge>
          </span>
        </AccordionTrigger>
        <AccordionContent>Content for the third section.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
