import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@robomous/ui-core";

/**
 * `headingLevel` follows the heading above the accordion. Under this `<h3>` the triggers are
 * `<h4>`, so the outline has no gap and none repeats a level.
 */
export default function HeadingLevel() {
  return (
    <section className="flex w-full max-w-md flex-col gap-2">
      <h3 className="text-sm font-medium">Project settings</h3>
      <Accordion type="single" collapsible>
        <AccordionItem value="general">
          <AccordionTrigger headingLevel={4}>General</AccordionTrigger>
          <AccordionContent>Project name and description.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="export">
          <AccordionTrigger headingLevel={4}>Export</AccordionTrigger>
          <AccordionContent>Formats and splits.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
