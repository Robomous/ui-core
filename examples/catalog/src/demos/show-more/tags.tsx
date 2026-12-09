import { Badge, ShowMore, ShowMoreContent, ShowMoreTrigger } from "@robomous/ui-core";

const tags = Array.from({ length: 16 }, (_, index) => `Tag ${index + 1}`);

/** `collapsedHeight` is any CSS length: two rows of chips, with the hidden count in the label. */
export default function Tags() {
  return (
    <ShowMore className="w-full max-w-sm">
      <ShowMoreContent collapsedHeight="3.25rem" className="flex flex-wrap gap-1.5">
        {tags.map((name) => (
          <Badge key={name} variant="outline" className="w-16 justify-center">
            {name}
          </Badge>
        ))}
      </ShowMoreContent>
      <ShowMoreTrigger moreLabel="Show 6 more tags" lessLabel="Show fewer" />
    </ShowMore>
  );
}
