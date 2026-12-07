import { Tabs, TabsContent, TabsList, TabsTrigger } from "@robomous/ui-core";

/** `default` raises the active trigger on a muted track; `line` clears the track and underlines it instead. */
export default function Variants() {
  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <Tabs defaultValue="account">
        <TabsList aria-label="Default variant">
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
      <Tabs defaultValue="account">
        <TabsList variant="line" aria-label="Line variant" className="w-full">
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
    </div>
  );
}
