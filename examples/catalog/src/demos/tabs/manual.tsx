import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `activationMode="manual"` makes the arrow keys only move focus; Enter or Space opens the panel. */
export default function Manual() {
  return (
    <Tabs defaultValue="account" activationMode="manual" className="w-full max-w-md">
      <TabsList aria-label="Manual activation">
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
