import {
  Button,
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@robomous/ui-core";

/** An `<img>` as the first child bleeds to the card's edges and takes its rounded corners. */
export default function CoverImage() {
  return (
    <Card className="w-full max-w-xs">
      <img
        src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
        alt=""
        className="aspect-video w-full bg-muted object-cover"
      />
      <CardHeader>
        <CardTitle>Cover image</CardTitle>
        <CardDescription>The image keeps a fixed aspect ratio.</CardDescription>
      </CardHeader>
      <CardFooter>
        <CardDescription>12 photos</CardDescription>
        <Button variant="outline" size="sm">
          Open
        </Button>
      </CardFooter>
    </Card>
  );
}
