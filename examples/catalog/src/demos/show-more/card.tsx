import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ShowMore,
  ShowMoreContent,
  ShowMoreTrigger,
} from "@robomous/ui-core";

/**
 * The wash under the sticky control is the colour of the page unless told otherwise, so on a Card
 * `--show-more-surface` names the card's own, and the wash does not show as a band.
 */
export default function InCard() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Release notes</CardTitle>
        <CardDescription>What changed in 0.7.</CardDescription>
      </CardHeader>
      <CardContent>
        <ShowMore className="[--show-more-surface:var(--card)]">
          <ShowMoreContent collapsedHeight="5rem" className="flex flex-col gap-2">
            <p>
              Disclosures animate their height with the grid, so a region of any size opens in the
              same time and never leaves a frame at the wrong size.
            </p>
            <p>
              The trigger of a long region sticks to the bottom of the viewport while it is open, on
              a wash of the surface the region sits on.
            </p>
            <p>
              Closing scrolls the page along with the collapse, so the control stays under the
              pointer instead of the page jumping to somewhere the reader did not choose.
            </p>
            <p>
              Links below the fold leave the tab order while it is collapsed, and come back once it
              is open.
            </p>
          </ShowMoreContent>
          <ShowMoreTrigger />
        </ShowMore>
      </CardContent>
    </Card>
  );
}
