import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** `size="sm"` tightens `--card-spacing` for header, content and footer at once. */
export default function Compact() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
      {(["default", "sm"] as const).map((size) => (
        <Card key={size} size={size}>
          <CardHeader>
            <CardTitle>{size === "sm" ? "Small" : "Default"}</CardTitle>
            <CardDescription>A short description.</CardDescription>
          </CardHeader>
          <CardContent>
            <p>The body holds the content.</p>
          </CardContent>
          <CardFooter>
            <CardDescription>Updated today</CardDescription>
            <Button variant="outline" size="sm">
              Action
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
