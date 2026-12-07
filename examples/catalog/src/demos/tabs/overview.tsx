import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** One row of triggers switches between panels that share the region below it. */
export default function Overview() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Settings sections">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-2 text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="pt-2 text-muted-foreground">
        Content for the security panel.
      </TabsContent>
      <TabsContent value="billing" className="pt-2 text-muted-foreground">
        Content for the billing panel.
      </TabsContent>
    </Tabs>
  );
}
