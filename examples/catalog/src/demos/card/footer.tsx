import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** The context sits at the start and the actions at the end; a narrow card wraps the context. */
export default function Footer() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 items-start gap-6 sm:grid-cols-[1fr_auto]">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Route pick-route-v3</CardTitle>
          <CardDescription>Warehouse north, 6 robots assigned.</CardDescription>
        </CardHeader>
        <CardFooter>
          <CardDescription>Updated 4 minutes ago</CardDescription>
          <Button variant="outline">Pause</Button>
          <Button>Open</Button>
        </CardFooter>
      </Card>
      <Card className="w-full sm:w-56">
        <CardHeader>
          <CardTitle>Narrow card</CardTitle>
          <CardDescription>The context wraps above the actions.</CardDescription>
        </CardHeader>
        <CardFooter>
          <CardDescription>Updated 4 minutes ago</CardDescription>
          <Button variant="outline">Pause</Button>
          <Button>Open</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
