import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `disabled` on a single `TabsTrigger` dims it and blocks selection without removing it from the row. */
export default function Disabled() {
  return (
    <Tabs defaultValue="account" className="w-full max-w-md">
      <TabsList aria-label="Disabled trigger">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="pt-2 text-muted-foreground">
        Content for the account panel.
      </TabsContent>
      <TabsContent value="security" className="pt-2 text-muted-foreground">
        Content for the security panel.
      </TabsContent>
    </Tabs>
  );
}
