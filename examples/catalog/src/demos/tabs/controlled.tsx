import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";
import { ArrowRightIcon } from "@robomous/ui-core/icons";
import { useState } from "react";

/** `value` and `onValueChange` let something outside the list, here a button, move the selection. */
export default function Controlled() {
  const [value, setValue] = useState("tab-1");

  return (
    <Tabs value={value} onValueChange={setValue} className="w-full max-w-md">
      <TabsList aria-label="Steps">
        <TabsTrigger value="tab-1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab-2">Tab 2</TabsTrigger>
        <TabsTrigger value="tab-3">Tab 3</TabsTrigger>
      </TabsList>
      <TabsContent value="tab-1" className="flex flex-col items-start gap-3 pt-2">
        <p className="text-muted-foreground">Content for tab 1.</p>
        <Button size="sm" onClick={() => setValue("tab-2")}>
          Next
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>
      <TabsContent value="tab-2" className="flex flex-col items-start gap-3 pt-2">
        <p className="text-muted-foreground">Content for tab 2.</p>
        <Button size="sm" onClick={() => setValue("tab-3")}>
          Next
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </TabsContent>
      <TabsContent value="tab-3" className="pt-2 text-muted-foreground">
        Content for tab 3.
      </TabsContent>
    </Tabs>
  );
}
