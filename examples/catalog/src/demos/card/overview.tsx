import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** A header, a body and a footer band: the context at the start, the actions at the end. */
export default function Overview() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Card title</CardTitle>
        <CardDescription>A short description of what the card holds.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>The body holds the content.</p>
      </CardContent>
      <CardFooter>
        <CardDescription>Edited 2 minutes ago</CardDescription>
        <Button variant="outline">Cancel</Button>
        <Button>Save</Button>
      </CardFooter>
    </Card>
  );
}
