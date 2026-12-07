import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `orientation="vertical"` puts the list beside its panels; triggers fill the list's width and align left. */
export default function Vertical() {
  return (
    <Tabs defaultValue="account" orientation="vertical" className="w-full max-w-md gap-6">
      <TabsList aria-label="Sections" className="w-32 shrink-0">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="text-muted-foreground">
        Content for the security panel.
      </TabsContent>
      <TabsContent value="billing" className="text-muted-foreground">
        Content for the billing panel.
      </TabsContent>
    </Tabs>
  );
}
